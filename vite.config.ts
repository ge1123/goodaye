import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: "/goodaye/",
  plugins: [vue(), tailwind()],
});
