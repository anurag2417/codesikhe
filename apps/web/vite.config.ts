import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    envDir: '../../',
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, './src'),
        },
    },
    worker: {
        format: 'es',
    },
    optimizeDeps: {
        include: ['@ruby/wasm-wasi/dist/browser'],
    },
    server: {
        port: 5173,
        strictPort: true,
    },
});
