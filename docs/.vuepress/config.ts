import { dirname, join } from "path"
import { defineUserConfig, PageHeader } from 'vuepress'
import { viteBundler } from "@vuepress/bundler-vite"
import { defaultTheme } from '@vuepress/theme-default'
import { path, fs } from '@vuepress/utils'

import { googleAnalyticsPlugin } from '@vuepress/plugin-google-analytics'
import { registerComponentsPlugin } from '@vuepress/plugin-register-components'
import { seoPlugin } from "@vuepress/plugin-seo"
import { sitemapPlugin } from "@vuepress/plugin-sitemap"

function htmlDecode(input: string): string {
  return input.replace("&#39;", "'").replace("&amp;", "&").replace("&quot;", '"')
}

function fixPageHeader(header: PageHeader) {
  header.title = htmlDecode(header.title)
  header.children.forEach(child => fixPageHeader(child))
}

export default defineUserConfig({
  lang: 'en-GB',
  title: 'Sierra Softworks Schemas',
  description: 'Schema files used by Sierra Softworks tools, and their documentation.',

  head: [
    ['meta', { name: "description", content: "Schema files used by Sierra Softworks tools, and their documentation." }],
    ['link', { rel: 'icon', href: 'https://cdn.sierrasoftworks.com/logos/icon_small.ico' }],
    ["script", {
        async: "",
        src: "https://analytics.sierrasoftworks.com/tracker.js",
        "data-api": "https://analytics.sierrasoftworks.com",
        "data-auto-capture-exceptions": "true",
    }],
  ],

  // The theme helper imports a VuePress `@temp` module, which only resolves when
  // it is bundled into the SSR build rather than loaded from node_modules.
  bundler: viteBundler({ viteOptions: { ssr: { noExternal: ['@vuepress/theme-helper'] } } }),

  extendsPage(page, app) {
    const fixedHeaders = page.headers || []
    fixedHeaders.forEach(header => fixPageHeader(header))

    page.headers = fixedHeaders
  },

  async onPrepared(app) {
    const srcDir = join(dirname(dirname(__dirname /* .vuepress */) /* docs */) /* $repo */, "src")
    await fs.copy(srcDir, app.dir.public(), {
      overwrite: true,
      filter: f => !path.basename(f).startsWith("test.")
    })
  },

  theme: defaultTheme({
    logo: 'https://cdn.sierrasoftworks.com/logos/icon.png',

    socialLinks: [
      { icon: "github", link: "https://github.com/SierraSoftworks/schemas" },
    ],

    editLink: {
      pattern: "https://github.com/SierraSoftworks/schemas/edit/main/docs/:path",
      text: "Edit this page on GitHub",
    },

    nav: [
      {
        text: "Schemas",
        link: "/schemas.md"
      },
      {
        text: "Report an Issue",
        link: "https://github.com/SierraSoftworks/schemas/issues/new",
        target: "_blank"
      }
    ],

    sidebar: {
      '/': [
        {
          text: "Schemas",
          items: [
            { link: '/schemas.md' }
          ]
        },
        {
          text: "Config",
          items: [
            { link: '/git-tool/README.md' },
            { link: '/wkd/README.md' },
          ]
        },
        {
          text: "APIs",
          items: [
            { link: '/bender/README.md' },
            { link: '/rex/README.md' },
            { link: '/roadmap/README.md' },
          ]
        }
      ]
    }
  }),

  plugins: [
    googleAnalyticsPlugin({ id: "G-WJQ1PVYVH0" }),
    seoPlugin({
      hostname: "https://schemas.sierrasoftworks.com",
      author: {
        name: "Sierra Softworks",
        url: "https://sierrasoftworks.com"
      },
    }),
    sitemapPlugin({
      hostname: "https://schemas.sierrasoftworks.com",
      changefreq: "weekly",
    }),
    registerComponentsPlugin({
      componentsDir: path.resolve(__dirname, './components'),
    })
  ]
})
