import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const backend = env.VITE_BACKEND_URL || 'http://localhost:5001'

  return {
    plugins: [react()],
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: backend,
          changeOrigin: true,
          secure: false,
        },
        '^/[a-zA-Z0-9_-]+$': {
          target: backend,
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
  }
})
