import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { arrange } from './dev/arrange-plugin'
import weather from './api/weather'

/* The live temperature works in the local preview too. */
const localWeather = () => {
  const use = (s: { middlewares: { use: (path: string, f: typeof weather) => unknown } }) => { s.middlewares.use('/api/weather', weather) }
  return { name: 'local-weather', configureServer: use, configurePreviewServer: use }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), arrange(), localWeather()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
    cssCodeSplit: true,
    manifest: true, // scripts/prerender.mjs reads it to preload each page's own code
  },
})
