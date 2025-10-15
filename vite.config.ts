import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'VueToastLib',
      fileName: (format) => `index.${format}.js`,
      formats: ['es', 'cjs']
    },
    rollupOptions: {
      external: ['vue'],
      output: {
        globals: { 
          vue: 'Vue'
        }
      }
    },
    sourcemap: true,
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInclude: ['**/*.css']
  }
})