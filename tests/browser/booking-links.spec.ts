import { expect, test } from '@playwright/test';

test('legacy and copied booking links redirect once and preserve the campaign', async ({
  request,
}) => {
  const query = '?utm_source=tiktok&utm_medium=social&utm_campaign=review';
  for (const path of [
    '/book',
    '/book-review%E2%81%A0',
    '/book-review%E2%81%A0%EF%BF%BC',
    '/book-review%e2%81%a0%ef%bf%bc',
  ]) {
    const response = await request.get(path + query, { maxRedirects: 0 });
    expect(response.status(), path).toBe(308);
    const target = new URL(response.headers().location, response.url());
    expect(target.href).toBe(new URL('/book-review' + query, response.url()).href);
  }

  const clean = await request.get('/book-review' + query, { maxRedirects: 0 });
  expect(clean.status()).toBe(200);
  for (const path of ['/book-other', '/book-review%E2%81%A0-extra']) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }
});

test('mobile visitors can request a review from a copied caption link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  let submitted: unknown;
  await page.route('**/api/enquiry', (route) => {
    submitted = route.request().postDataJSON();
    return route.fulfill({ json: { delivery: 'sent', reference: 'mobile-test' } });
  });

  await page.goto('/book-review\u2060\ufffc?utm_source=tiktok&utm_medium=social');
  await expect(page).toHaveURL('/book-review?utm_source=tiktok&utm_medium=social');
  await page.getByRole('button', { name: 'Reject analytics cookies' }).click();
  const bar = page.getByRole('navigation', { name: 'Quick contact' });
  const action = bar.getByRole('link', { name: 'Request a review' });
  await expect(action).toBeInViewport();
  expect(await action.evaluate((link) =>
    link.scrollWidth <= link.clientWidth && link.scrollHeight <= link.clientHeight,
  )).toBe(true);
  await action.click();
  await expect(page).toHaveURL(/#request-review$/);
  await expect(page.getByLabel('Your name', { exact: true })).toBeInViewport();
  await page.getByLabel('Your name', { exact: true }).fill('Mobile Visitor');
  await page.getByLabel('Email address', { exact: true }).fill('mobile@example.com');
  await page.getByRole('button', { name: 'Request Your Financial & Estate Review' }).click();
  await expect(page.getByRole('status')).toContainText('mobile-test');
  expect(submitted).toMatchObject({
    firstCampaign: { utm_source: 'tiktok', utm_medium: 'social' },
    latestCampaign: { utm_source: 'tiktok', utm_medium: 'social' },
  });
});
