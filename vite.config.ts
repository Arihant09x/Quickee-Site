import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'motion', test: /node_modules\/(framer-motion|motion-dom|motion-utils)\// },
            { name: 'gsap', test: /node_modules\/(gsap|@gsap)\// },
            { name: 'vendor', test: /node_modules\// },
          ],
        },
      },
    },
  },
});
