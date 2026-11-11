import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    // Fuerza a Vite a escuchar en todas las IPs locales (IPv4 e IPv6)
    host: true, 
    allowedHosts: ['.trycloudflare.com'],
    hmr: {
      clientPort: 443
    }
  }
})
