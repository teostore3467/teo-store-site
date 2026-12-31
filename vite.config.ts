import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  define: {
    'import.meta.env.V27_PREVIEW': JSON.stringify(
      (process.env.VERCEL_ENV === 'preview' && ['preview/tech-v27-2027','preview/tech-v28-v32'].includes(process.env.VERCEL_GIT_COMMIT_REF ?? '')) ||
      (process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'preview/tech-v28-v32')
    ),
  },
  plugins: [react(), tailwindcss()],
  build: {
    cssCodeSplit: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-runtime', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'supabase-runtime', test: /[\\/]node_modules[\\/]@supabase[\\/]/, priority: 20 },
            { name: 'router-runtime', test: /[\\/]node_modules[\\/](react-router|react-router-dom)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
