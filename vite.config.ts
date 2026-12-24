import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  // Social previews need absolute URLs. Vercel provides the production domain at build time.
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl = env.SITE_URL || (domain ? `https://${domain}` : '');
  return {
    plugins: [
      react(),
      tailwindcss(),
      {name: 'site-url', transformIndexHtml: {order: 'pre' as const, handler: (html: string) => html.replaceAll('%SITE_URL%', siteUrl)}},
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify; file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
