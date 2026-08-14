import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  schema?: object | object[];
  noindex?: boolean;
}

const DEFAULT_KEYWORDS = [
  'Lebanese motorcycles',
  'motorcycles in Lebanon',
  'Lebanon motorcycles',
  'motorcycle showroom Lebanon',
  'SYM SHEX 125 Lebanon',
  'SYM motorcycles Lebanon',
  'buy motorcycle Lebanon',
  'motorcycle accessories Lebanon',
  'motorcycle parts Lebanon',
  'motorcycle oil Lebanon',
  'motorcycle export Lebanon',
  'imported motorcycles Lebanon',
  'Mantash Motorcycles',
  'Lebanon motorcycle delivery'
].join(', ');

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  image,
  url = '',
  type = 'website',
  schema,
  noindex = false
}) => {
  const siteName = 'Mantash Motorcycles';
  const fullTitle = title
    ? (title.includes(siteName) ? title : `${title} | ${siteName}`)
    : 'Mantash Motorcycles Lebanon | Premium Motorcycles & Global Export';

  const defaultDescription = 'Premium motorcycles, accessories & parts in Lebanon — imported and exported worldwide. Leading motorcycle showroom in Lebanon for all your biking needs.';
  const defaultImage = 'https://mantashautomotives.com/social-preview.png';
  const siteUrl = 'https://mantashautomotives.com';
  const canonicalUrl = `${siteUrl}${url.startsWith('/') ? url : `/${url}`}`;
  const metaDescription = description || defaultDescription;
  const metaKeywords = keywords ? `${keywords}, ${DEFAULT_KEYWORDS}` : DEFAULT_KEYWORDS;
  const metaImage = image ? (image.startsWith('http') ? image : `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`) : defaultImage;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <meta name="author" content="Mantash Motorcycles" />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Canonical Link */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Geo / Local SEO Tags for Lebanon */}
      <meta name="geo.region" content="LB" />
      <meta name="geo.placename" content="Beirut, Lebanon" />
      <meta name="geo.position" content="33.8938;35.5018" />
      <meta name="ICBM" content="33.8938, 35.5018" />

      {/* Hreflang Multi-language Alternate Tags */}
      <link rel="alternate" hrefLang="en" href={canonicalUrl} />
      <link rel="alternate" hrefLang="ar" href={canonicalUrl} />
      <link rel="alternate" hrefLang="ja" href={canonicalUrl} />
      <link rel="alternate" hrefLang="de" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={metaImage} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:locale:alternate" content="ar_LB" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={metaImage} />

      {/* Structured Data (JSON-LD) */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
