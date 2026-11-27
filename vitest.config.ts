/// <reference types="vitest" />
import { defineConfig, configDefaults } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    // نادیده گرفتن پوشه e2e و node_modules
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
