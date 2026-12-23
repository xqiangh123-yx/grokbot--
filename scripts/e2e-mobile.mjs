import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env.KUCI_URL || 'http://127.0.0.1:4173';
const outDir = process.env.KUCI_SHOTS || '/opt/cursor/artifacts';
fs.mkdirSync(outDir, { recursive: true });

const errors = [];
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

async function shot(page, name) {
  await page.screenshot({ path: path.join(outDir, name), fullPage: false });
}

async function assertNoEmoji(page, label) {
  const text = await page.evaluate(() => document.body.innerText);
  if (emojiRe.test(text)) {
    throw new Error(`${label} contains system emoji: ${text.match(emojiRe)[0]}`);
  }
}

async function assertTouchAndOverflow(page, label) {
  const report = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const nodes = [...document.querySelectorAll('button')];
    const small = nodes
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { testid: el.getAttribute('data-testid') || el.textContent?.trim().slice(0, 18), w: r.width, h: r.height };
      })
      .filter((x) => x.w > 0 && x.h > 0 && (x.w < 48 || x.h < 48));
    return { overflow, small, width: window.innerWidth };
  });
  if (report.overflow) throw new Error(`${label} has horizontal overflow`);
  if (report.small.length) {
    throw new Error(`${label} touch targets < 48px: ${JSON.stringify(report.small.slice(0, 8))}`);
  }
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--ignore-gpu-blocklist']
  });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('console: ' + msg.text());
  });

  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="home-screen"]');
  await assertNoEmoji(page, 'S1');
  await assertTouchAndOverflow(page, 'S1');
  await shot(page, 's1_home.png');

  await page.click('[data-testid="mod-alchemy"]');
  await page.waitForSelector('[data-testid="alchemy-screen"]');
  await shot(page, 's2_alchemy_pick.png');
  await page.click('[data-testid="ore-w_pipi"]');
  await page.click('[data-testid="alchemy-start"]');
  for (let i = 0; i < 4; i++) await page.click('[data-testid="alchemy-smash"]');
  await page.click('[data-testid="reagent-soda"]');
  await page.click('[data-testid="reagent-lemon"]');
  await page.waitForSelector('[data-testid="alchemy-reveal"]');
  await assertNoEmoji(page, 'S2');
  await assertTouchAndOverflow(page, 'S2');
  await shot(page, 's2_alchemy.png');
  await page.click('[data-testid="alchemy-speak"]');
  await page.click('[data-testid="alchemy-save"]');
  await page.waitForSelector('[data-testid="base-screen"]');

  await page.click('[data-testid="trophy-soda_lemon"]');
  await page.waitForSelector('[data-testid="trophy-soda_lemon"].flipped');
  await page.click('[data-testid="will-no-throw"]');
  await assertNoEmoji(page, 'S5');
  await assertTouchAndOverflow(page, 'S5');
  await shot(page, 's5_base.png');
  await page.click('[data-testid="base-home"]');

  await page.click('[data-testid="mod-focus"]');
  await page.waitForSelector('[data-testid="focus-screen"]');
  await page.click('[data-testid="focus-dur-demo"]');
  await page.click('[data-testid="focus-start"]');
  await page.click('[data-testid="focus-mine"]');
  await page.click('[data-testid="focus-home"]');
  await page.waitForSelector('[data-testid="focus-nudge"]');
  await page.click('[data-testid="focus-nudge"] .btn-amber');
  await assertNoEmoji(page, 'S3');
  await assertTouchAndOverflow(page, 'S3');
  await shot(page, 's3_focus.png');
  await page.waitForSelector('[data-testid="focus-done"]', { timeout: 15000 });
  await page.click('[data-testid="focus-done"] button');

  await page.click('[data-testid="mod-theater"]');
  await page.waitForSelector('[data-testid="theater-screen"]');
  await page.click('[data-testid="story-blocks"]');
  await page.click('[data-testid="mind-read"]');
  await page.click('[data-testid="choice-impulse"]');
  await page.click('[data-testid="choice-empathy"]');
  await page.waitForSelector('.comic-panel.resolved');
  await assertNoEmoji(page, 'S4');
  await assertTouchAndOverflow(page, 'S4');
  await shot(page, 's4_theater.png');
  await page.click('[data-testid="theater-home"]');

  await page.click('[data-testid="parent-entry"]');
  await page.waitForSelector('[data-testid="parent-gate"]');
  await shot(page, 's5_parent_gate.png');
  await assertTouchAndOverflow(page, 'parent-gate');
  await page.locator('[data-answer="1"]').click();
  await page.waitForSelector('[data-testid="parent-space"]');
  await page.click('[data-testid="tab-report"]');
  await page.waitForSelector('[data-testid="weekly-report"]');
  const reportText = await page.locator('[data-testid="weekly-report"]').innerText();
  if (!reportText.includes('本周炼成酷词')) throw new Error('weekly report missing 本周炼成酷词');
  if (reportText.includes('改造脏话')) throw new Error('weekly report still uses old wording');
  await assertNoEmoji(page, 'parent-space');
  await shot(page, 's5_parent_report.png');
  await page.click('[data-testid="tab-words"]');
  await shot(page, 's5_parent_words.png');
  await page.click('[data-testid="parent-close"]');

  await browser.close();

  const realErrors = errors.filter((e) => !/AudioContext|NotAllowedError|speechSynthesis|vibrate|play\(\) failed|The play\(\) request/i.test(e));
  if (realErrors.length) {
    console.error(realErrors.join('\n'));
    process.exit(1);
  }
  console.log('E2E_OK');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
