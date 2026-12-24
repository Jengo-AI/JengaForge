import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(() => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      define: {
        // Use Vercel's native markers even when no Vite framework preset is set.
        __JF_VERCEL_ENV__: JSON.stringify(process.env.VERCEL_ENV ?? process.env.VITE_VERCEL_ENV ?? ''),
        __JF_VERCEL_TARGET_ENV__: JSON.stringify(process.env.VERCEL_TARGET_ENV ?? process.env.VITE_VERCEL_TARGET_ENV ?? ''),
      },
      plugins: [react(), tailwindcss()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        chunkSizeWarningLimit: 1200,
        rollupOptions: {
          input: {
            app: path.resolve(__dirname, 'index.html'),
            tools: path.resolve(__dirname, 'discover/ai-tools-kenya.html'),
            compare: path.resolve(__dirname, 'discover/compare-ai-tools.html'),
            stacks: path.resolve(__dirname, 'discover/ai-workflow-stacks.html'),
          },
          output: {
            manualChunks: {
              'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
              'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/app-check'],
              'vendor-charts': ['recharts'],
              'vendor-motion': ['motion/react'],
            }
          }
        }
      }
    };
});
