import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
    type?: string;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description,
    image,
    url,
    type = 'website'
}) => {
    const siteName = 'MANTASH MOTORCYCLES';
    const fullTitle = title ? `${title} | ${siteName}` : 'MANTASH AUTOMOTIVES - Premium Motorcycles & Global Export';
    const defaultDescription = 'Premium imported motorcycles and accessories for Lebanon and worldwide export. Explore our collection of high-performance bikes, parts, and gear with global shipping.';
    const defaultImage = '/social-preview.png'; // Homepage screenshot
    const siteUrl = 'https://mantashautomotives.com';

    const seoData = {
        title: fullTitle,
        description: description || defaultDescription,
        image: image || defaultImage,
        url: url ? `${siteUrl}${url}` : siteUrl,
    };

    return (
        <Helmet>
            {/* Primary Meta Tags */}
            <title>{seoData.title}</title>
            <meta name="title" content={seoData.title} />
            <meta name="description" content={seoData.description} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:url" content={seoData.url} />
            <meta property="og:title" content={seoData.title} />
            <meta property="og:description" content={seoData.description} />
            <meta property="og:image" content={seoData.image} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={seoData.url} />
            <meta property="twitter:title" content={seoData.title} />
            <meta property="twitter:description" content={seoData.description} />
            <meta property="twitter:image" content={seoData.image} />
        </Helmet>
    );
};

export default SEO;
