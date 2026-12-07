import { copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build, defineConfig } from 'vite'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))

function whatsappContentScript() {
  let outputDir = resolve(projectRoot, 'dist')

  return {
    name: 'whatsapp-content-script',
    configResolved(config: { root: string; build: { outDir: string } }) {
      outputDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      await build({
        configFile: false,
        root: projectRoot,
        logLevel: 'warn',
        build: {
          outDir: outputDir,
          emptyOutDir: false,
          lib: {
            entry: resolve(projectRoot, 'src/features/whatsapp/content/whatsapp-content.ts'),
            name: 'WhatsAppContent',
            formats: ['iife'],
            fileName: () => 'whatsapp-content.js',
          },
        },
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const isFirefox = mode === 'firefox'

  return {
    base: './',
    resolve: {
      alias: {
        '@': resolve(projectRoot, 'src'),
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      whatsappContentScript(),
      ...(isFirefox
        ? [
            {
              name: 'firefox-extension-manifest',
              apply: 'build' as const,
              async writeBundle(outputOptions: { dir?: string }) {
                const outputDir = outputOptions.dir ?? resolve(projectRoot, 'dist-firefox')
                await copyFile(
                  resolve(projectRoot, 'extension/manifest.firefox.json'),
                  resolve(outputDir, 'manifest.json'),
                )
              },
            },
          ]
        : []),
    ],
    build: {
      outDir: isFirefox ? 'dist-firefox' : 'dist',
    },
  }
})
