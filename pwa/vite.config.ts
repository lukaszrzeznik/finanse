import { aiPlugin } from './server/aiPlugin.ts';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, '.', 'VITE_').VITE_BASE ?? './', // względne ścieżki domyślnie, lub VITE_BASE dla hostingu pod podścieżką
  server: { host: '127.0.0.1', port: 5174, fs: { allow: ['..'] } },
  plugins: [
    react(),
    aiPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'finanse', short_name: 'finanse', lang: 'pl', display: 'standalone', orientation: 'portrait',
        background_color: '#0A0C10', theme_color: '#0A0C10', start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
    }),
  ],
}));
