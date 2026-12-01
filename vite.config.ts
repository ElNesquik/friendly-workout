import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', // relative paths so the build works from any folder or server path
  plugins: [react()],
  server: {port: 5173},
  preview: {port: 8000},
});
