import { setupAuth } from './auth.mjs'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite';
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    { name: 'accounts', configureServer: setupAuth, configurePreviewServer: setupAuth },
    react(),
      tailwindcss(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
