import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { bookshopServer } from './server/demoServer.js'

export default defineConfig({
  plugins: [react(), bookshopServer()],
})

