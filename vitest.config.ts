import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./features/portfolio-chat/tests/setup.ts"],
    include: ["components/**/*.test.tsx", "features/portfolio-chat/tests/**/*.test.ts", "features/portfolio-chat/tests/**/*.test.tsx"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});