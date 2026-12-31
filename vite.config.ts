import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  define: {
    'import.meta.env.V27_PREVIEW': JSON.stringify(process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'preview/tech-v27-2027'),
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
