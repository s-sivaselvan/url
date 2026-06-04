import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
      '^/[a-zA-Z0-9_-]+$': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
        bypass: (req) => {
          const path = req.url;
          // Skip proxying for assets, API routes, or specific frontend routes
          const frontendRoutes = ['/', '/login', '/register', '/dashboard'];
          if (
            path.startsWith('/api') || 
            path.includes('.') || 
            frontendRoutes.includes(path) ||
            path.startsWith('/stats/')
          ) {
            return path; // Skip proxy
          }
          // For anything else matching the regex, we proxy it to the backend
        }
      }
    }
  }
})
