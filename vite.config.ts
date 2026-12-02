import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 開 --host，等同一 Wi-Fi 嘅 iPad 可以用電腦 IP 連入嚟玩
  server: {
    host: true,
    port: 5173,
  },
})
