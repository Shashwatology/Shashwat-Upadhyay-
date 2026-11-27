import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from 'vite-plugin-pwa';

import { localChat } from "./dev/local-chat";
import { localDictation, localVoice } from "./dev/local-voice";
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const dev = command === "serve" && mode === "development";
  return {
    define: {
      __LOCAL_CHAT__: JSON.stringify(dev && Boolean(env.LOCAL_CHAT_MODEL)),
      __LOCAL_VOICE__: JSON.stringify(dev && process.platform === "win32"),
      __LOCAL_DICTATION__: JSON.stringify(dev && localDictation),
    },
    server: {
      host: "::",
      port: 8080,
    },
    plugins: [
      react(),
      ...(dev && env.LOCAL_CHAT_MODEL ? [localChat(env.LOCAL_CHAT_MODEL)] : []),
      ...(dev && process.platform === "win32" ? [localVoice(env.PORTFOLIO_VOICE_REFERENCE)] : []),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'robots.txt', 'apple-touch-icon.png'],
        manifest: {
          name: 'Shashwat Upadhyay Portfolio',
          short_name: 'Shashwat',
          description: 'ML Researcher & AI Architect specializing in AI-driven systems and Digital Twins.',
          theme_color: '#080808',
          background_color: '#080808',
          display: 'standalone',
          icons: [
            {
              src: '/favicon.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: '/favicon.png',
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: '/favicon.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ]
        }
      }),
      // Security headers plugin for dev server
      {
        name: 'security-headers',
        configureServer(server: any) {
          server.middlewares.use((_req: any, res: any, next: any) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader('X-Frame-Options', 'DENY');
            res.setHeader('X-XSS-Protection', '1; mode=block');
            res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
            res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
            res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
            next();
          });
        }
      }
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
