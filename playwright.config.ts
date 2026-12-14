import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3107",
    url: "http://127.0.0.1:3107",
    env: { WINTER_E2E: "1", DATABASE_URL: "" },
  },
  use: { launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
});
