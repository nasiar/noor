import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so it works at https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: './',
});
