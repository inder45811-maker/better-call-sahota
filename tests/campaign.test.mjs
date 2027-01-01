import assert from 'node:assert/strict';
import test from 'node:test';
import { googleCampaign } from '../lib/google-analytics.ts';

test('only known public labels can override campaign attribution', () => {
  assert.deepEqual(
    googleCampaign('?utm_source=Facebook&utm_medium=social&utm_campaign=review&utm_content=post'),
    { campaign_source: 'facebook', campaign_medium: 'social', campaign_name: 'review', campaign_content: 'post' },
  );
  assert.deepEqual(googleCampaign('?utm_source=instagram&utm_medium=07900000000&utm_content=John&utm_id=123&utm_campaign=person%40example.com&gclid=secret'), {
    campaign_source: 'instagram',
  });
  assert.deepEqual(googleCampaign('?utm_source=facebook&utm_source=tiktok&utm_campaign=review'), {});
  assert.deepEqual(googleCampaign('?utm_medium=email&utm_campaign=review'), {});
  assert.deepEqual(googleCampaign('?utm_source=someone%40example.com'), {});
});
