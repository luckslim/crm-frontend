import { copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))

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
