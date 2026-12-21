import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  timeout: 60000,
  // Several sessions share this machine; under load a 5 s wait was too short for 3D pages.
  expect: { timeout: 10000 },
  use: { baseURL: "http://127.0.0.1:5173" },
  webServer: [
    {
      command: "npm run dev:rooms",
      url: "http://127.0.0.1:8787",
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: "npm run preview",
      url: "http://127.0.0.1:4173",
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: "npm run dev",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: true,
      timeout: 120000,
    },
  ],
});
