import { test, expect } from '@playwright/test';
import { pageCatalog, sitemapEntries } from '../../lib/seo';
import services from '../../lib/services.json' with { type: 'json' };
import { site } from '../../lib/site';
const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta[^>]+(?:name|property)="${name}"[^>]+content="([^"]*)"`))?.[1];
const jsonLd = (html: string) =>
  Array.from(
    html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    (m) => JSON.parse(m[1]),
  );
test('every canonical page has unique search metadata and parseable, accurate structured data in server HTML', async ({
  request,
}) => {
  const titles = new Set<string>(),
    descriptions = new Set<string>();
  for (const entry of pageCatalog) {
    const route = '/' + entry.path;
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    const html = await response.text();
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    expect(title, route).toBeTruthy();
    expect(titles.has(title!), route + ' duplicate title').toBe(false);
    titles.add(title!);
    const description = meta(html, 'description');
    expect(description?.length, route).toBeGreaterThan(40);
    expect(descriptions.has(description!), route + ' duplicate description').toBe(false);
    descriptions.add(description!);
    const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/)?.[1];
    expect(canonical, route + ' canonical').toBeTruthy();
    expect(new URL(canonical!).href, route).toBe(new URL(route, site.origin).href);
    expect(new URL(meta(html, 'og:url')!).href, route).toBe(new URL(route, site.origin).href);
    expect(meta(html, 'robots'), route).toContain(site.preview ? 'noindex' : 'index');
    expect(meta(html, 'twitter:title'), route).toBeTruthy();
    expect(meta(html, 'twitter:card'), route).toBe('summary_large_image');
    expect(new URL(meta(html, 'og:image')!).pathname, route).toBe('/opengraph-image');
    expect(new URL(meta(html, 'twitter:image')!).pathname, route).toBe('/opengraph-image');
    const graphs = jsonLd(html);
    expect(graphs, route).toHaveLength(2);
    const nodes = graphs.flatMap((g) => g['@graph']);
    expect(
      nodes.some((n) => n['@type'] === 'Organization'),
      route,
    ).toBe(true);
    expect(
      nodes.some((n) => n['@id'] === site.origin + route + '#webpage'),
      route,
    ).toBe(true);
    expect(
      nodes.some((n) => n['@type'] === 'BreadcrumbList'),
      route,
    ).toBe(!!entry.path);
    expect(JSON.stringify(graphs), route).not.toMatch(
      /aggregateRating|hasCredential|streetAddress|priceRange/,
    );
    if (entry.kind === 'article') expect(nodes.some((n) => n['@type'] === 'Article')).toBe(true);
    if (entry.kind === 'service') {
      expect(nodes.some((n) => n['@type'] === 'Service')).toBe(true);
      const service = services.find((s) => s.pillar + '/' + s.slug === entry.path)!;
      for (const f of service.faqs)
        expect(html).toContain(f.a.replaceAll('&', '&amp;').replaceAll("'", '&#x27;'));
      expect(html).toContain('AT A GLANCE');
      expect(html).toContain('Further reading');
    }
  }
  expect(pageCatalog.filter((p) => p.kind === 'service')).toHaveLength(20);
});
test('service discovery links, useful guides and the social image are available without client rendering', async ({ request }) => {
  const homepage = await (await request.get('/')).text();
  for (const slug of ['wills', 'trusts', 'lasting-powers-of-attorney', 'inheritance-tax-planning']) {
    const path = '/estate-planning/' + slug;
    expect(homepage).toContain('href="' + path + '"');
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('What to bring to your initial review');
    expect(html).toContain('Related planning guides');
    expect(html).toMatch(/<time\b[^>]*datetime="2026-12-02"/i);
    const links = Array.from(html.matchAll(/href="(\/[^"#?]*)"/g), (match) => match[1]);
    const validPaths = new Set(pageCatalog.map((entry) => '/' + entry.path));
    for (const link of links.filter((link) => !link.startsWith('/_next/') && !link.includes('.'))) {
      expect(validPaths.has(link), path + ' has broken internal link ' + link).toBe(true);
    }
  }
  const image = await request.get('/opengraph-image');
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/png');
  const bytes = await image.body();
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});
test('crawl rules, canonical sitemap coverage, redirects and missing pages stay consistent', async ({
  request,
}) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('User-Agent: OAI-SearchBot');
  if (site.preview) {
    expect(robots).toContain('Disallow: /');
  } else {
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('sitemap.xml');
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  if (site.preview) {
    expect(sitemap).not.toContain('<loc>');
  } else {
    expect(sitemap).toContain('<loc>');
  }
  expect(
    sitemapEntries()
      .map((p) => new URL(p.url).pathname)
      .sort(),
  ).toEqual(pageCatalog.map((p) => '/' + p.path).sort());
  expect((await request.get('/videos', { maxRedirects: 0 })).status()).toBe(308);
  const missing = await request.get('/not-a-real-search-page');
  expect(missing.status()).toBe(404);
  expect(meta(await missing.text(), 'robots')).toContain('noindex');
});
