---
paths:
  - "src/app/**"
  - "src/**/*.tsx"
---

# Performance, SEO, Accessibility & i18n Rules

## Performance
1. Use `next/image` for all images, with `width`/`height` or `fill` + `sizes`.
2. Use `next/font` for fonts. No external font `<link>` tags.
3. Load third-party scripts with `next/script` and an explicit `strategy`.
4. Lazy-load heavy client components (charts, editors, maps) with `dynamic()`.
5. Keep `'use client'` surface minimal.
6. Import only what you use from large libraries.
7. Targets: LCP < 2.5s, INP < 200ms, CLS < 0.1.

## SEO
8. Every page exports `metadata` or `generateMetadata`.
9. Set `metadataBase` and a title template in the root layout.
10. The app has `app/sitemap.ts` and `app/robots.ts`.
11. Every public page has a canonical URL and an Open Graph image.
12. Add JSON-LD structured data on product, article and organization pages.

## Accessibility
13. Use semantic HTML (`button`, `nav`, `main`, `header`, `ul`). No clickable `div`s.
14. Every input has a `<label>`.
15. Every meaningful image has `alt`. Decorative images use `alt=""`.
16. Every interactive element is keyboard-accessible with a visible focus style.
17. Modals trap focus and return focus on close.
18. Meet WCAG AA color contrast.
19. One `<h1>` per page. Headings don't skip levels.

## i18n (when required)
20. Use next-intl with a `[locale]` route segment.
21. No hardcoded UI strings.
22. Format dates, numbers and currency with locale-aware formatters.

## Examples

### Images, fonts, scripts
```tsx
// ❌ Bad
<img src="/hero.png" />
<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet" />
<script src="https://www.googletagmanager.com/gtag/js" />

// ✅ Good
import Image from 'next/image';
import Script from 'next/script';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-sans' });

<Image src="/hero.png" alt="Team working together" width={1200} height={600} priority />
<Script src="https://www.googletagmanager.com/gtag/js" strategy="afterInteractive" />
```

### Lazy loading
```tsx
import dynamic from 'next/dynamic';

const RevenueChart = dynamic(() => import('./revenue-chart').then((m) => m.RevenueChart), {
  loading: () => <ChartSkeleton />,
});
```

### Metadata
```tsx
// src/app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: { default: 'Acme', template: '%s | Acme' },
  description: 'Acme helps teams ship faster.',
  openGraph: { type: 'website', siteName: 'Acme' },
};

// src/app/(shop)/products/[slug]/page.tsx
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/products/${slug}` },
    openGraph: { images: [product.imageUrl] },
  };
}
```

### Sitemap & robots
```ts
// src/app/sitemap.ts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listProductSlugs();
  return [
    { url: `${env.NEXT_PUBLIC_APP_URL}/`, changeFrequency: 'weekly', priority: 1 },
    ...products.map((p) => ({ url: `${env.NEXT_PUBLIC_APP_URL}/products/${p.slug}`, lastModified: p.updatedAt })),
  ];
}

// src/app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/dashboard', '/api'] }, sitemap: `${env.NEXT_PUBLIC_APP_URL}/sitemap.xml` };
}
```

### JSON-LD
```tsx
const jsonLd = { '@context': 'https://schema.org', '@type': 'Product', name: product.name, image: product.imageUrl };
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
```

### Accessibility
```tsx
// ❌ Bad
<div onClick={openMenu}>Menu</div>
<input placeholder="Email" />
<img src={logo} />

// ✅ Good
<button type="button" onClick={openMenu} aria-expanded={isOpen} aria-controls="main-menu">Menu</button>
<label htmlFor="email">Email</label>
<input id="email" type="email" autoComplete="email" />
<Image src={logo} alt="Acme logo" />
```

### i18n
```tsx
// ❌ Bad
<h1>Welcome back</h1>
<p>{price}$ · {date.toLocaleDateString()}</p>

// ✅ Good
const t = useTranslations('dashboard');
const format = useFormatter();
<h1>{t('welcomeBack')}</h1>
<p>{format.number(price, { style: 'currency', currency: 'USD' })} · {format.dateTime(date, { dateStyle: 'medium' })}</p>
```
