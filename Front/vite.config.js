// defineConfig даёт подсказки к полям конфига Vite
import { defineConfig } from "vite";
// Плагин собирает JSX
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // фронт слушает этот порт
    proxy: {
      // Запросы /api с фронта уходят на бэкенд, браузер не упирается в CORS
      "/api": { target: "http://localhost:8000", changeOrigin: true },
      // Вложения отдаёт тот же бэкенд
      "/uploads": { target: "http://localhost:8000", changeOrigin: true },
    },
  },
});
