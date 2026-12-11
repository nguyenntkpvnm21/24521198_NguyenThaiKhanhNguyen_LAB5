import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // The Node production service serves both web and API on one origin.
  // Keep a local .env API URL available to dev, never to the built client.
  define: command === 'build' ? { 'import.meta.env.VITE_API_URL': JSON.stringify('') } : {},
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
  },
}));
