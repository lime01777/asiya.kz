import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://asiya.kz';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/manager/', '/api/', '/checkout/', '/profile/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
