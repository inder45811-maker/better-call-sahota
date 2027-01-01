import { expect, test, type Page } from '@playwright/test';

// Exercise the production host guard without making any requests to the site.
const origin = 'https://bettercallsim.co.uk';
async function serveLocalBuild(page: Page) {
  await page.route(origin + '/**', async (route) => {
    const url = new URL(route.request().url());
    const local = 'http://127.0.0.1:4173' + url.pathname + url.search;
    const response = await route.fetch({ url: local, maxRedirects: 0, maxRetries: 2 });
    await route.fulfill({ response });
  });
}

test.afterEach(async ({ page }) => {
  if (page.url().startsWith(origin + '/')) {
    // Let Next.js prefetches finish before discarding the routed document.
    await page.waitForLoadState('networkidle');
    await page.goto('about:blank');
    await page.unrouteAll({ behavior: 'wait' });
  }
});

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
  await serveLocalBuild(page);
  const googleRequests: string[] = [];
  await page.route('**/www.googletagmanager.com/**', async (route) => {
    googleRequests.push(route.request().url());
    await route.fulfill({ contentType: 'application/javascript', body: '' });
  });
  await page.route('**/*google-analytics.com/**', (route) => route.abort());
  await page.route('**/_vercel/insights/**', (route) => route.fulfill({ body: '' }));
  await page.goto(origin + '/cookies?email=private@example.com#secret');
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
  await page.context().addCookies([{ name: '_ga', value: 'test', url: origin }]);
  await page.getByRole('button', { name: 'Reject analytics cookies' }).click();
  expect(await page.evaluate(() => (window as unknown as Record<string, unknown>)['ga-disable-G-75QSEDY16N'])).toBe(true);
  expect((await page.context().cookies()).some((cookie) => cookie.name === '_ga')).toBe(false);
  await page.getByRole('link', { name: 'The Plan', exact: true }).first().click();
  await expect(page).toHaveURL(origin + '/the-plan');
  expect(pageviews(await commands())).toHaveLength(3);
  // Reloading mid-prefetch can cancel the intercepted request during route.fetch.
  await page.waitForLoadState('networkidle');
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(0);
  expect(googleRequests).toHaveLength(1);
});

test('Google Analytics records only confirmed enquiries and excludes submitted details', async ({ page }) => {
  await serveLocalBuild(page);
  await page.route('**/www.googletagmanager.com/**', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/*google-analytics.com/**', (route) => route.abort());
  await page.route('**/_vercel/insights/**', (route) => route.fulfill({ body: '' }));
  let succeed = false;
  await page.route('**/api/enquiry', (route) => route.fulfill({
    status: succeed ? 200 : 500,
    json: succeed ? { delivery: 'sent', reference: 'private-reference' } : { error: 'Delivery failed' },
  }));
  await page.goto(origin + '/book-review');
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

test('a campaign survives opening cookie settings without sending the raw URL to Google', async ({ page }) => {
  await serveLocalBuild(page);
  await page.route('**/www.googletagmanager.com/**', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/*google-analytics.com/**', (route) => route.abort());
  await page.route('**/_vercel/insights/**', (route) => route.fulfill({ body: '' }));
  await page.goto(origin + '/book-review?utm_source=tiktok&utm_medium=social&utm_campaign=review&utm_content=bio&email=private@example.com#secret');
  await page.getByRole('link', { name: 'Cookies and analytics settings' }).click();
  await expect(page).toHaveURL(origin + '/cookies');
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(0);
  await page.getByRole('button', { name: 'Accept analytics cookies' }).click();
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(1);
  const commands = await page.evaluate(() =>
    (window as unknown as { dataLayer: IArguments[] }).dataLayer.map((args) => Array.from(args)),
  );
  expect(commands.find(([name]) => name === 'config')?.[2]).toMatchObject({
    campaign_source: 'tiktok', campaign_medium: 'social', campaign_name: 'review',
    campaign_content: 'bio', page_location: origin + '/cookies',
  });
  expect(JSON.stringify(commands)).not.toMatch(/utm_|private@example.com|#secret/);
});

test('local testing cannot send visits to the production GA4 property', async ({ page }) => {
  const requests: string[] = [];
  await page.route('**/www.googletagmanager.com/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/cookies');
  await page.getByRole('button', { name: 'Accept analytics cookies' }).click();
  await expect(page.getByText('Google Analytics cookies accepted.')).toBeVisible();
  await page.getByRole('link', { name: 'The Plan', exact: true }).first().click();
  await expect(page).toHaveURL(/\/the-plan$/);
  expect(requests).toEqual([]);
  await expect(page.locator('#bcs-google-analytics')).toHaveCount(0);
});
