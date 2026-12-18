import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
 testDir:"./tests/e2e", reporter:"list",
 use:{baseURL:"http://127.0.0.1:3000",...devices["Desktop Chrome"]},
 webServer:{command:"npm run dev",url:"http://127.0.0.1:3000",reuseExistingServer:!process.env.CI,env:{...process.env,DATABASE_URL:"postgresql://postgres:postgres@localhost:5432/creatorsapp",AUTH_SECRET:"e2e-only-secret-that-is-not-used-for-real-data-123456789"}}
});