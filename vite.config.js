import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    origin: process.env.VITE_ORIGIN || 'http://localhost:5173',
    allowedHosts: [
      '.devcompiler.t4e.in',
      'localhost',
      '127.0.0.1'
    ],
    fs: {
      allow: [
        '/home/coder/project',
        '/home/coder/project-template/node_modules'
      ]
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4000',
      },
      '/socket.io': {
        target: 'http://127.0.0.1:4000',
        ws: true,
      },
    },
    hmr: {
      clientPort: 8443,
      host: 'team-40-javatrix-app.devcompiler.t4e.in'
    }
  }
});
