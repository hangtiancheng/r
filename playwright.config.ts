import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4387/r/";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  timeout: 60000,
  use: {
    baseURL,
    browserName: "chromium",
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 568 },
  },
  webServer: {
    command: "vite preview --host 127.0.0.1 --port 4387 --strictPort",
    url: baseURL,
  },
});
