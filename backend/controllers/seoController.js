import Car from '../models/Car.js';
import cache from '../services/cacheService.js';

function getSiteOrigin(req) {
  const isLocal = (val) => !val || /localhost|127\.0\.0\.1/i.test(val);
  const siteUrl = process.env.SITE_URL?.replace(/\/+$/, '');
  if (siteUrl && (process.env.NODE_ENV !== 'production' || !isLocal(siteUrl))) {
    return siteUrl;
  }
  const firstClient = process.env.CLIENT_URL?.split(',')[0]?.trim()?.replace(/\/+$/, '');
  if (firstClient && (process.env.NODE_ENV !== 'production' || !isLocal(firstClient))) {
    return firstClient;
  }
  if (process.env.NODE_ENV === 'production') {
    return 'https://narula-cars-app.vercel.app';
  }
  const proto = req.protocol || 'http';
  const host = req.get('host');
  return `${proto}://${host}`;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function getSitemapXml(req, res, next) {
  try {
    const cached = cache.get('sitemap');
    if (cached) {
      res.set('Content-Type', 'application/xml; charset=utf-8');
      res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
      return res.status(200).send(cached);
    }

    const origin = getSiteOrigin(req);
    const cars = await Car.find({ status: 'available' })
      .select('slug updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    const staticRoutes = [
      { path: '/', changefreq: 'daily', priority: '1.0' },
      { path: '/cars', changefreq: 'daily', priority: '0.9' },
      { path: '/about', changefreq: 'monthly', priority: '0.6' },
      { path: '/contact', changefreq: 'monthly', priority: '0.6' },
    ];

    const urlEntries = [
      ...staticRoutes.map(
        (r) => `  <url>
    <loc>${escapeXml(`${origin}${r.path}`)}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
      ),
      ...cars.map((car) => {
        const segment = car.slug || car._id;
        const lastmod = car.updatedAt ? new Date(car.updatedAt).toISOString() : '';
        return `  <url>
    <loc>${escapeXml(`${origin}/cars/${segment}`)}</loc>${
          lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
        }
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join('\n')}
</urlset>`;

    cache.set('sitemap', xml, 300000);
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.status(200).send(xml);
  } catch (error) {
    next(error);
  }
}

export function getRobotsTxt(req, res) {
  const origin = getSiteOrigin(req);
  const body = `User-agent: *
Allow: /
Allow: /cars
Allow: /about
Allow: /contact

Disallow: /owner
Disallow: /owner/
Disallow: /admin
Disallow: /admin/
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`;
  res.set('Content-Type', 'text/plain; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=3600');
  res.status(200).send(body);
}
