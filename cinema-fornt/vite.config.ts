import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '^/(auth|generos|filmes|salas|sessoes|ingressos|lanches|pedidos)': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
