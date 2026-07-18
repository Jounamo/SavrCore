import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { site } from './site.config'
import { hero } from './src/content/copy'

/**
 * Injects every head tag that depends on site.config.ts: title, meta,
 * OG/Twitter cards, favicon links, theme CSS variables, and JSON-LD.
 * index.html stays free of hardcoded names and URLs.
 */
function seoInject(): Plugin {
  let base = '/'
  return {
    name: 'savr-seo-inject',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml() {
      const url = `${site.url}/`
      const ogImage = `${site.url}/og.png`
      const themeVars = Object.entries(site.theme)
        .map(([key, value]) => `--sc-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${value};`)
        .join(' ')

      const organization = {
        '@type': 'Organization',
        '@id': `${site.url}/#organization`,
        name: site.name,
        legalName: site.legalName,
        url,
        email: site.email,
        logo: `${site.url}/icon-512.png`,
      }
      const softwareApplication = {
        '@type': 'SoftwareApplication',
        name: site.name,
        url,
        description: site.description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        publisher: { '@id': `${site.url}/#organization` },
      }
      const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [organization, softwareApplication],
      }

      const meta = (props: Record<string, string>): HtmlTagDescriptor => ({
        tag: 'meta',
        attrs: props,
        injectTo: 'head',
      })

      const tags: HtmlTagDescriptor[] = [
        { tag: 'title', children: site.title, injectTo: 'head' },
        meta({ name: 'description', content: site.description }),
        meta({ name: 'theme-color', content: site.theme.cream }),
        { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: site.name }),
        meta({ property: 'og:url', content: url }),
        meta({ property: 'og:title', content: site.title }),
        meta({ property: 'og:description', content: site.description }),
        meta({ property: 'og:image', content: ogImage }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ property: 'og:image:alt', content: `${site.name}: ${site.ogTagline}` }),
        meta({ name: 'twitter:card', content: 'summary_large_image' }),
        meta({ name: 'twitter:title', content: site.title }),
        meta({ name: 'twitter:description', content: site.description }),
        meta({ name: 'twitter:image', content: ogImage }),
        { tag: 'link', attrs: { rel: 'icon', href: `${base}favicon.ico`, sizes: '32x32' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'manifest', href: `${base}manifest.webmanifest` }, injectTo: 'head' },
        // Lighthouse's LCP-discovery check flags the hero photo (Hero.tsx's
        // `ParallaxImage`, this SPA's actual LCP element on every route that
        // renders it) as "not discoverable in the initial document" — true
        // of any client-rendered `<img>`, since it only exists once React
        // mounts. A preload link naming the same path up front lets the
        // browser start that fetch immediately, in parallel with the JS
        // bundle, instead of waiting for hydration to even find out the
        // image exists.
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'image',
            href: `${base}${hero.image.src}`,
            type: 'image/webp',
            fetchpriority: 'high',
          },
          injectTo: 'head',
        },
        { tag: 'style', children: `:root { ${themeVars} }`, injectTo: 'head' },
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
      ]
      return tags
    },
  }
}

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), seoInject()],
})
