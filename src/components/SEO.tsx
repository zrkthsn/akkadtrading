import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  schema?: object | object[];
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  breadcrumbs?: Array<{ name: string; url: string }>;
}

const DEFAULT_KEYWORDS = [
  // Lebanon English Keywords
  'motorcycles in Lebanon',
  'motorcycles Lebanon',
  'buy motorcycle Lebanon',
  'motorcycle showroom Lebanon',
  'motorcycles for sale Tripoli',
  'used motorcycles Lebanon',
  'superbikes Lebanon',
  'SYM SHEX 125 Lebanon',
  'SYM scooter Lebanon',
  'Arrow exhaust Lebanon',
  'Motul oil Lebanon',
  'motorcycle parts Lebanon',
  'motorcycle accessories Tripoli',
  'motorcycle repair Lebanon',
  'motorcycle export Lebanon',
  'Akkad Trading Tripoli',
  'Akkad Trading',
  'Mitein Street motorcycle shop',
  'Yamaha Lebanon',
  'Honda motorcycle Lebanon',
  'Kawasaki Lebanon',
  'Ducati Tripoli',
  'Lebanon motorcycle delivery',
  // Lebanon Arabic Keywords (كلمات البحث في لبنان)
  'دراجات نارية في لبنان',
  'موتوسيكلات للبيع في لبنان',
  'اسعار الدراجات النارية في لبنان',
  'سكوتر للبيع لبنان',
  'سيم شيخ 125 لبنان',
  'معرض دراجات نارية طرابلس',
  'قطع غيار دراجات نارية لبنان',
  'زيوت موتول لبنان',
  'عوادم واكشمانات ايرو لبنان',
  'منتاش للدراجات النارية',
  'مانطاش موتورز طرابلس',
  'دراجات نارية شارع الميتين',
  'سكوتر SYM لبنان',
  'تصليح وتعديل دراجات نارية لبنان'
].join(', ');

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  image,
  url = '',
  type = 'website',
  schema,
  noindex = false,
  publishedTime,
  modifiedTime,
  author = 'Akkad Trading',
  breadcrumbs
}) => {
  const siteName = 'Akkad Trading';
  const fullTitle = title
    ? (title.includes(siteName) ? title : `${title} | ${siteName}`)
    : 'Akkad Trading | Premium Motorcycles & Global Export';

  const defaultDescription = 'Premium motorcycles, accessories & parts in Lebanon — imported and exported worldwide. Leading motorcycle showroom in Lebanon for all your biking needs.';
  const defaultImage = 'https://akkadtrading.com/hero-bg.jpg';
  const siteUrl = 'https://akkadtrading.com';
  const canonicalUrl = `${siteUrl}${url.startsWith('/') ? url : `/${url}`}`;
  const metaDescription = description || defaultDescription;
  const metaKeywords = keywords ? `${keywords}, ${DEFAULT_KEYWORDS}` : DEFAULT_KEYWORDS;
  const metaImage = image ? (image.startsWith('http') ? image : `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`) : defaultImage;

  // Generate automated BreadcrumbList schema if breadcrumbs provided
  const breadcrumbSchema = breadcrumbs && breadcrumbs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': crumb.name,
      'item': crumb.url.startsWith('http') ? crumb.url : `${siteUrl}${crumb.url.startsWith('/') ? crumb.url : `/${crumb.url}`}`
    }))
  } : null;

  const combinedSchema = schema
    ? (Array.isArray(schema)
        ? [...schema, ...(breadcrumbSchema ? [breadcrumbSchema] : [])]
        : (breadcrumbSchema ? [schema, breadcrumbSchema] : schema))
    : breadcrumbSchema;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={metaKeywords} />
      <meta name="author" content={author} />
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      )}

      {/* Canonical Link */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Geo / Local SEO Tags for Lebanon */}
      <meta name="geo.region" content="LB" />
      <meta name="geo.placename" content="Tripoli, Lebanon" />
      <meta name="geo.position" content="33.8497;35.5126" />
      <meta name="ICBM" content="33.8497, 35.5126" />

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
      <meta property="og:image:secure_url" content={metaImage} />
      <meta property="og:image:alt" content={fullTitle} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:locale:alternate" content="ar_LB" />

      {/* Article specific Open Graph */}
      {type === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {type === 'article' && modifiedTime && (
        <meta property="article:modified_time" content={modifiedTime} />
      )}
      {type === 'article' && (
        <meta property="article:author" content={author} />
      )}

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={metaImage} />
      <meta name="twitter:image:alt" content={fullTitle} />

      {/* Structured Data (JSON-LD) */}
      {combinedSchema && (
        <script type="application/ld+json">
          {JSON.stringify(combinedSchema)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
