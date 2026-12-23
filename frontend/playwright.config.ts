/**
 * End-to-end tests run against a production build, served on 127.0.0.1 at the part's own port
 * (decision D17): E2E_PORT, else the untracked .e2e-port file in the worktree, else 3100. They
 * run on full Chromium (channel 'chromium'), which reports what a real browser reports, the
 * favicon request included (decision D26). Two workers at most. Shared file: changes go through
 * the integrator.
 *
 * Two modes:
 * - `npm run test:e2e` (after `npm run build`): the normal build in .next.
 *   - chromium: every spec except tour and driver specs, at Desktop Chrome size.
 *   - tour: specs named tour-*.spec.ts, with a 120 s timeout (a full tour takes about 45 s).
 *   - reduced-motion: tests tagged @reduced-motion, with prefers-reduced-motion: reduce.
 * - `npm run test:e2e:driver` (after `npm run build:driver`): the driver build in .next-e2e,
 *   served on the part's port + 100; only specs named *.driver.spec.ts run (decision D28).
 */
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig, devices, type Project } from '@playwright/test';

function basePort(): number {
  if (process.env.E2E_PORT) return Number(process.env.E2E_PORT);
  if (existsSync('.e2e-port')) return Number(readFileSync('.e2e-port', 'utf8').trim());
  return 3100;
}

const DRIVER = process.env.E2E_DRIVER === '1';
const PORT = basePort() + (DRIVER ? 100 : 0);
const TOUR_SPECS = /tour-[^/]*\.spec\.ts$/;
const DRIVER_SPECS = /\.driver\.spec\.ts$/;
const browser = { ...devices['Desktop Chrome'], channel: 'chromium' };

const normalProjects: Project[] = [
  {
    name: 'chromium',
    testIgnore: [TOUR_SPECS, DRIVER_SPECS],
    grepInvert: /@reduced-motion/,
    use: browser,
  },
  {
    name: 'tour',
    testMatch: TOUR_SPECS,
    testIgnore: DRIVER_SPECS,
    grepInvert: /@reduced-motion/,
    timeout: 120_000,
    use: browser,
  },
  {
    name: 'reduced-motion',
    testIgnore: DRIVER_SPECS,
    grep: /@reduced-motion/,
    use: { ...browser, reducedMotion: 'reduce' },
  },
];

const driverProjects: Project[] = [
  {
    name: 'driver',
    testMatch: DRIVER_SPECS,
    timeout: 120_000,
    use: browser,
  },
];

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 2,
  retries: 0,
  forbidOnly: true,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: DRIVER ? driverProjects : normalProjects,
  webServer: {
    command: `npm run ${DRIVER ? 'start:driver' : 'start'} -- --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
