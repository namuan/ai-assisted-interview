import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  use: {
    channel: 'chromium',
    baseURL: (process.env.LAB_URL || 'http://127.0.0.1:5173').replace(/\/?$/, '/')
  },
  webServer: process.env.LAB_URL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true
  }
})
