#!/usr/bin/env node
// Visits the app in a real browser so the site's telemetry script records each visit.
// Usage: node visit.mjs --do error|request|slow|all --times 20 --url <address> [--phone] [--ok]
import { chromium, devices } from 'playwright';

const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

const DEFAULT_URL = 'https://alexgvozden.github.io/cp-test-vite/';
const ACTIONS = ['error', 'request', 'slow'];

const USAGE = `Usage: node visit.mjs [options]

Options:
  --do <error|request|slow|all>  Which visits to make (default: all)
  --times <n>                    Visits per action (default: 1)
  --url <address>                Site address (default: ${DEFAULT_URL})
  --phone                        Use a phone viewport and user agent
  --ok                           Make normal, bug-free visits instead of bug-triggering ones
  --concurrency <n>              Visits side by side, up to 4 (default: 4)
  --help                         Show this message

With --do all, --times is the number of visits for each of error, request and slow.
`;

function parseArgs(argv) {
  const opts = {
    do: 'all',
    times: 1,
    url: DEFAULT_URL,
    phone: false,
    ok: false,
    concurrency: 4,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const [flag, inline] = arg.includes('=') ? [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)] : [arg, undefined];
    const value = () => {
      if (inline !== undefined) return inline;
      i += 1;
      return argv[i];
    };

    switch (flag) {
      case '--do':
        opts.do = value();
        break;
      case '--times':
        opts.times = Number.parseInt(value(), 10);
        break;
      case '--url':
        opts.url = value();
        break;
      case '--concurrency':
        opts.concurrency = Number.parseInt(value(), 10);
        break;
      case '--phone':
        opts.phone = true;
        break;
      case '--ok':
        opts.ok = true;
        break;
      case '--help':
      case '-h':
        process.stdout.write(USAGE);
        process.exit(0);
        break;
      default:
        throw new Error(`Unknown option: ${arg}\n\n${USAGE}`);
    }
  }

  if (opts.do !== 'all' && !ACTIONS.includes(opts.do)) {
    throw new Error(`--do must be one of ${ACTIONS.join(', ')}, all`);
  }
  if (!Number.isFinite(opts.times) || opts.times < 1) {
    throw new Error('--times must be a positive number');
  }
  if (!Number.isFinite(opts.concurrency) || opts.concurrency < 1) {
    opts.concurrency = 1;
  }
  opts.concurrency = Math.min(4, opts.concurrency);
  opts.url = opts.url.endsWith('/') ? opts.url : `${opts.url}/`;
  return opts;
}

function buildPlan(opts) {
  if (opts.ok) {
    return Array.from({ length: opts.times }, () => ({ action: 'ok', label: 'ok' }));
  }
  const actions = opts.do === 'all' ? ACTIONS : [opts.do];
  const plan = [];
  for (const action of actions) {
    for (let n = 1; n <= opts.times; n += 1) {
      plan.push({ action, label: `${action} ${n}/${opts.times}` });
    }
  }
  return plan;
}

function contextOptions(phone) {
  if (phone) {
    const device = devices['Pixel 7'];
    return {
      userAgent: device.userAgent,
      viewport: device.viewport,
      deviceScaleFactor: device.deviceScaleFactor,
      isMobile: device.isMobile,
      hasTouch: device.hasTouch,
    };
  }
  return {
    userAgent: DESKTOP_USER_AGENT,
    viewport: { width: 1366, height: 850 },
  };
}

function observeLcp() {
  window.__cpLcp = [];
  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__cpLcp.push({
          startTime: Math.round(entry.startTime),
          size: entry.size,
          url: entry.url || '',
          element: entry.element
            ? `${entry.element.tagName.toLowerCase()}${
                typeof entry.element.className === 'string' && entry.element.className
                  ? `.${entry.element.className.split(' ')[0]}`
                  : ''
              }`
            : '',
        });
      }
    });
    observer.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Largest contentful paint is not reported in this browser.
  }
}

async function performAction(page, action, baseUrl) {
  switch (action) {
    case 'error': {
      await page.goto(baseUrl, { waitUntil: 'load' });
      const split = page.getByRole('button', { name: 'Split the bill' });
      await split.waitFor({ timeout: 15000 });
      const removeButtons = page.locator('button[aria-label^="Remove "]');
      while ((await removeButtons.count()) > 0) {
        await removeButtons.first().click();
      }
      await split.click();
      await page.waitForTimeout(300);
      break;
    }
    case 'request': {
      await page.goto(`${baseUrl}#/rates`, { waitUntil: 'load' });
      await page
        .getByText("Couldn't load", { exact: false })
        .or(page.locator('.rate-table'))
        .first()
        .waitFor({ timeout: 15000 });
      break;
    }
    case 'slow': {
      await page.goto(`${baseUrl}#/guide`, { waitUntil: 'load' });
      await page.getByRole('heading', { name: 'The quick guide to tipping' }).waitFor({ timeout: 15000 });
      break;
    }
    case 'ok': {
      await page.goto(baseUrl, { waitUntil: 'load' });
      const split = page.getByRole('button', { name: 'Split the bill' });
      await split.waitFor({ timeout: 15000 });
      await page.getByLabel('Bill amount').fill('84.50');
      await page.getByRole('button', { name: '20%' }).click();
      await page.getByLabel('New guest name').fill('Guest 3');
      await page.getByRole('button', { name: 'Add guest' }).click();
      await split.click();
      await page.getByText(/Per person:/).waitFor({ timeout: 5000 });
      await page.getByRole('button', { name: '18%' }).click();
      await split.click();
      await page.getByText(/Per person:/).waitFor({ timeout: 5000 });
      break;
    }
    default:
      throw new Error(`Unknown action: ${action}`);
  }
}

function shorten(text, max) {
  const single = String(text).replace(/\s+/g, ' ').trim();
  return single.length > max ? `${single.slice(0, max - 1)}…` : single;
}

async function runVisit(browser, entry, index, opts) {
  const context = await browser.newContext(contextOptions(opts.phone));
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  const badResponses = [];
  const started = Date.now();

  page.on('pageerror', (error) => pageErrors.push(`${error.name}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      badResponses.push(`${response.status()} ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => {
    badResponses.push(`failed ${request.url()}`);
  });

  await page.addInitScript(observeLcp);

  const result = {
    ...entry,
    ok: true,
    failure: '',
    pageErrors,
    consoleErrors,
    badResponses,
    lcp: null,
    durationMs: 0,
  };

  try {
    await performAction(page, entry.action, opts.url);
    await page.waitForTimeout(entry.action === 'slow' ? 11500 : 6500);

    result.lcp = await page.evaluate(() => {
      const entries = window.__cpLcp || [];
      return entries.length > 0 ? entries[entries.length - 1] : null;
    });

    const other = await context.newPage();
    await other.bringToFront();
    await page.waitForTimeout(600);
    await page.close();
    await other.close();
  } catch (error) {
    result.ok = false;
    result.failure = error instanceof Error ? error.message : String(error);
    await page.close().catch(() => {});
  } finally {
    await context.close().catch(() => {});
    result.durationMs = Date.now() - started;
  }

  console.log(formatLine(result, index));
  return result;
}

let totalVisits = 0;

function formatLine(result, index) {
  const line = [
    `[${index + 1}/${totalVisits} ${result.label}]`,
    result.ok ? 'ok' : 'FAILED',
    `${(result.durationMs / 1000).toFixed(1)}s`,
    result.pageErrors.length > 0
      ? `pageerror="${shorten(result.pageErrors[0], 90)}"`
      : 'pageerror=none',
    result.badResponses.length > 0
      ? `http>=400=[${result.badResponses.map((item) => shorten(item, 70)).join(', ')}]`
      : 'http>=400=none',
    result.lcp
      ? `lcp=${(result.lcp.startTime / 1000).toFixed(2)}s(${result.lcp.element || 'text'})`
      : 'lcp=none',
  ];
  if (!result.ok && result.failure) {
    line.push(`failure="${shorten(result.failure, 100)}"`);
  }
  return line.join(' ');
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;

  async function workerLoop() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, workerLoop));
  return results;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const plan = buildPlan(opts);
  totalVisits = plan.length;

  console.log(
    `Visits: ${plan.length} (${opts.ok ? 'normal' : opts.do}) against ${opts.url}` +
      `${opts.phone ? ' as a phone' : ' as desktop Chrome'}, ${Math.min(opts.concurrency, plan.length)} at a time`,
  );

  const browser = await chromium.launch();
  let results;
  try {
    results = await runPool(plan, opts.concurrency, (entry, index) =>
      runVisit(browser, entry, index, opts),
    );
  } finally {
    await browser.close();
  }

  const failed = results.filter((result) => !result.ok);
  const withPageError = results.filter((result) => result.pageErrors.length > 0);
  const withBadResponse = results.filter((result) => result.badResponses.length > 0);
  const lcpTimes = results
    .map((result) => result.lcp?.startTime)
    .filter((value) => typeof value === 'number');
  const slowestLcp = lcpTimes.length > 0 ? Math.max(...lcpTimes) : null;

  console.log(
    `Summary: ${results.length} visits, ${results.length - failed.length} ok, ${failed.length} failed; ` +
      `${withPageError.length} with page errors, ${withBadResponse.length} with HTTP 4xx/5xx or failed requests, ` +
      `${slowestLcp !== null ? `slowest LCP ${(slowestLcp / 1000).toFixed(2)}s` : 'no LCP reported'}`,
  );

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
