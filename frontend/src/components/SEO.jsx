import { useEffect } from 'react';

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function SEO({
  title,
  description,
  keywords,
  canonicalPath,
  image = '/narula-cars-logo.jpg',
  type = 'website',
  noindex = false,
  structuredData = null,
}) {
  useEffect(() => {
    const siteOrigin =
      import.meta.env.VITE_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : '');
    const fullTitle = title ? `${title} | NARULACARS` : 'NARULACARS — Certified Pre-Owned Cars';
    const canonicalUrl = canonicalPath ? `${siteOrigin}${canonicalPath}` : window.location.href;
    const absoluteImage = image?.startsWith('http') ? image : `${siteOrigin}${image}`;

    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    if (keywords) upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    upsertLink('canonical', canonicalUrl);

    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', absoluteImage);

    const existingLd = document.head.querySelectorAll('script[data-seo-jsonld="true"]');
    existingLd.forEach((node) => node.remove());

    if (structuredData) {
      const items = Array.isArray(structuredData) ? structuredData : [structuredData];
      items.forEach((schema) => {
        if (!schema) return;
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-jsonld', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }
  }, [title, description, keywords, canonicalPath, image, type, noindex, structuredData]);

  return null;
}
