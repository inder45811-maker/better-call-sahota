import { expect, test } from '@playwright/test';

test('analytics strips query data and honours the visitor preference across page loads', async ({
  page,
}) => {
  await page.route('**/_vercel/insights/script.js', (route) =>
    route.fulfill({ contentType: 'application/javascript', body: '' }),
  );
  await page.goto('/cookies');
  await expect(
    page.locator('script[data-sdkn="@vercel/analytics/next"]'),
  ).toHaveCount(1);

  const filteredUrl = await page.evaluate(() => {
    const { vaq } = window as unknown as {
      vaq: Array<
        [
          string,
          (event: { type: 'pageview'; url: string }) => { url: string } | null,
        ]
      >;
    };
    const beforeSend = vaq.find(([name]) => name === 'beforeSend')?.[1];
    return beforeSend?.({
      type: 'pageview',
      url: location.origin + '/book-review?email=test@example.com#example',
    })?.url;
  });
  expect(filteredUrl).toBe('http://127.0.0.1:4173/book-review');

  await page
    .getByRole('button', { name: 'Turn off website analytics' })
    .click();
  await expect(page.getByRole('status')).toContainText('Website analytics off');
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Turn on website analytics' }),
  ).toBeVisible();
  await expect(
    page.locator('script[data-sdkn="@vercel/analytics/next"]'),
  ).toHaveCount(0);

  await page.getByRole('button', { name: 'Turn on website analytics' }).click();
  await expect(page.getByRole('status')).toContainText(
    'Website analytics allowed',
  );
  await expect(
    page.locator('script[data-sdkn="@vercel/analytics/next"]'),
  ).toHaveCount(1);
});

test('Google Analytics waits for consent, strips URL data, counts navigation once and stops after refusal', async ({ page }) => {
  const googleRequests: string[] = [];
  await page.route('**/www.googletagmanager.com/**', async (route) => {
    googleRequests.push(route.request().url());
    await route.fulfill({ contentType: 'application/javascript', body: '' });
  });
  await page.route('**/*google-analytics.com/**', (route) => route.abort());
  await page.route('**/_vercel/insights/**', (route) => route.fulfill({ body: '' }));
  await page.goto('/cookies?email=private@example.com#secret');
  expect(googleRequests).toHaveLength(0);
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(0);
  await page.getByRole('button', { name: 'Accept analytics cookies' }).click();
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(1);
  await expect.poll(() => googleRequests.length).toBe(1);
  const commands = () => page.evaluate(() => {
    const w = window as unknown as { dataLayer?: IArguments[] };
    return (w.dataLayer || []).map((command) => Array.from(command));
  });
  let queue = await commands();
  const pageviews = (items: unknown[][]) => items.filter((item) => item[0] === 'event' && item[1] === 'page_view');
  expect(pageviews(queue)).toHaveLength(1);
  expect(JSON.stringify(queue)).not.toContain('private@example.com');
  expect(JSON.stringify(queue)).not.toContain('#secret');
  expect(queue).toContainEqual(['consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  }]);
  await page.getByRole('link', { name: 'The Plan', exact: true }).first().click();
  await expect.poll(async () => pageviews(await commands()).length).toBe(2);
  await page.getByRole('link', { name: 'Cookies & analytics', exact: true }).click();
  await expect.poll(async () => pageviews(await commands()).length).toBe(3);
  await page.context().addCookies([{ name: '_ga', value: 'test', url: 'http://127.0.0.1:4173' }]);
  await page.getByRole('button', { name: 'Reject analytics cookies' }).click();
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['ga-disable-G-75QSEDY16N'])).toBe(true);
  expect((await page.context().cookies()).some((cookie) => cookie.name === '_ga')).toBe(false);
  await page.getByRole('link', { name: 'The Plan', exact: true }).first().click();
  expect(pageviews(await commands())).toHaveLength(3);
  await page.reload();
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(0);
  expect(googleRequests).toHaveLength(1);
});

test('Google Analytics records only confirmed enquiries and excludes submitted details', async ({ page }) => {
  await page.route('**/www.googletagmanager.com/**', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/*google-analytics.com/**', (route) => route.abort());
  await page.route('**/_vercel/insights/**', (route) => route.fulfill({ body: '' }));
  let succeed = false;
  await page.route('**/api/enquiry', (route) => route.fulfill({
    status: succeed ? 200 : 500,
    json: succeed ? { delivery: 'sent', reference: 'private-reference' } : { error: 'Delivery failed' },
  }));
  await page.goto('/book-review');
  await page.getByRole('button', { name: 'Accept analytics cookies' }).click();
  await page.getByLabel('Your name', { exact: true }).fill('Private Test Visitor');
  await page.getByLabel('Email address', { exact: true }).fill('private@example.com');
  await page.getByLabel(/Anything you’d like to add/).fill('Private financial details');
  await page.getByRole('button', { name: 'Request Your Financial & Estate Review', exact: true }).click();
  await expect(page.locator('form').getByRole('alert')).toContainText('Delivery failed');
  const events = () => page.evaluate(() => {
    const w = window as unknown as { dataLayer?: IArguments[] };
    return (w.dataLayer || []).map((command) => Array.from(command)).filter((command) => command[0] === 'event');
  });
  expect((await events()).some((event) => event[1] === 'generate_lead')).toBe(false);
  succeed = true;
  await page.getByRole('button', { name: 'Request Your Financial & Estate Review', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('private-reference');
  const sent = await events();
  expect(sent.filter((event) => event[1] === 'generate_lead')).toHaveLength(1);
  expect(JSON.stringify(sent)).not.toMatch(/Private Test Visitor|private@example.com|private-reference|Private financial details/);
});
