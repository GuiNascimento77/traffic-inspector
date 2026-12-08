import { defineConfig } from "@playwright/test";
import ports from "./__ports.cjs";
export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  timeout: 60_000,
  use: { baseURL: `http://localhost:${ports.website}`, trace: "retain-on-failure" },
  reporter: process.env.CI ? "github" : "list",
  webServer: {
    command: "bun run dev",
    url: `http://localhost:${ports.website}`,
    // Nunca reutilizar outro projeto que esteja servindo na mesma porta.
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: {
          executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
        },
      },
    },
  ],
});
