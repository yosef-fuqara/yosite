import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { yoSiteSeoPlugin } from './src/seo/vite-seo-plugin.js'
import { projectSitesPlugin } from './src/seo/project-sites-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    yoSiteSeoPlugin(),
    projectSitesPlugin(),
    react(),
    tailwindcss(),
  ],
  server: {
    host: true,
  },
  optimizeDeps: {
    include: ['lottie-web/build/player/lottie_light'],
  },
})
