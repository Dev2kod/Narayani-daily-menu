import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  // If you deploy under a subpath (e.g. https://username.github.io/narayani-menu/)
  // uncomment the next line and set it to your repo name before running `npm run build`:
  // base: '/narayani-menu/',
})
