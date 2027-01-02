import type { WebSite, WithContext } from 'schema-dts';
import { getSiteBaseUrl, SEO_DEFAULTS } from '@/lib/seo';

export function WebSiteSchema() {
  const baseUrl = getSiteBaseUrl();

  const jsonLd: WithContext<WebSite> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SEO_DEFAULTS.siteName,
    alternateName: ['DGT', 'DGT Events VN'],
    url: `${baseUrl}/`,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
      }}
    />
  );
}
