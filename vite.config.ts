import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.VITE_DEV_BACKEND_URL || 'http://localhost:8080';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        // In development the browser calls /api on the Vite server and Vite forwards it
        // to the backend. Same origin for the browser, so no CORS setup is needed.
        '/api': {
          target: backend,
          changeOrigin: true,
          configure: (proxy) => {
            // Spring runs its CORS check whenever an Origin header is present. Drop it so
            // the backend treats proxied calls like same-origin requests.
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.removeHeader('origin');
            });
          },
        },
      },
    },
    preview: {
      port: 4173,
    },
    build: {
      rollupOptions: {
        onwarn(warning, warn) {
          // zod ships comments Rollup cannot place; harmless, so keep the build output clean.
          if (warning.code === 'INVALID_ANNOTATION' && /node_modules[\\/]zod/.test(warning.id ?? '')) return;
          warn(warning);
        },
      },
    },
  };
});
