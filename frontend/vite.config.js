import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    watch: { usePolling: true }, // nécessaire pour détecter les changements dans Docker
    proxy: {
      '/api': 'http://localhost:4000',      // API REST
      '/graphql': 'http://localhost:4001',  // API GraphQL
    },
  },
});
