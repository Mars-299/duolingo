import { setupAuth } from './auth.mjs'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite';
// https://vite.dev/config/
function accounts(server) {
  setupAuth(server, new URL('./.env.accounts.sqlite', import.meta.url))
}

export default defineConfig({
  plugins: [
    { name: 'accounts', configureServer: accounts, configurePreviewServer: accounts },
    react(),
      tailwindcss(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
