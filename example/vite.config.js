import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const libSrc = fileURLToPath(new URL('../src/index.js', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // Use the library source directly, so the example runs without building dist/.
    alias: { '@addressperfect/vue-address-autocomplete': libSrc },
    // ../src imports "vue"; make sure it resolves to the example's single copy.
    dedupe: ['vue']
  },
  server: {
    fs: { allow: ['..'] }
  }
})
