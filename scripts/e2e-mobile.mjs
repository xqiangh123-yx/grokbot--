import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env.KUCI_URL || 'http://127.0.0.1:4173';
const outDir = process.env.KUCI_SHOTS || '/opt/cursor/artifacts';
fs.mkdirSync(outDir, { recursive: true });

const errors = [];

async function shot(page, name) {
  await page.screenshot({ path: path.join(outDir, name), fullPage: false });
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    channel: 'chrome',
    args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist']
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
  await shot(page, '01_home.png');

  // Module 1 alchemy
  await page.click('[data-testid="mod-alchemy"]');
  await page.waitForSelector('#game-root');
  await page.waitForSelector('.monster-badge');
  await shot(page, '02_alchemy_entry.png');
  await page.click('.monster-badge');
  await page.waitForSelector('#hp-wrap.show');
  await page.waitForTimeout(700);
  await shot(page, '03_smash_word.png');

  // smash until pour
  for (let i = 0; i < 16; i++) {
    const phase = await page.evaluate(() => window.__GAME__?.getState?.().phase);
    if (phase !== 'smash') break;
    await page.locator('#gl-canvas').click({ position: { x: 195, y: 420 }, force: true });
    await page.waitForTimeout(80);
  }
  await page.waitForSelector('#panel-pour.show', { timeout: 8000 });
  await page.click('.reagent-btn.soda');
  await page.click('.reagent-btn.lemon');
  await page.waitForSelector('#panel-math.show', { timeout: 8000 });
  const ans = await page.evaluate(() => window.__GAME__?.getState?.().mathAnswer);
  await page.locator('.math-opt', { hasText: String(ans) }).click();
  await page.waitForSelector('#panel-reveal.show', { timeout: 8000 });
  await shot(page, '04_reveal_replace.png');
  await page.click('#to-scenario-btn');
  await page.waitForSelector('#btn-choice-cool');
  await page.click('#btn-choice-cool');
  await page.waitForSelector('#to-shout-btn');
  await page.click('#to-shout-btn');
  const shout = page.locator('#shout-btn');
  await shout.dispatchEvent('pointerdown');
  await page.waitForFunction(() => window.__GAME__?.getState?.().shoutDone === true, null, { timeout: 8000 });
  await shout.dispatchEvent('pointerup');
  await page.waitForFunction(() => {
    const btn = document.getElementById('to-camp-btn');
    return !!btn && getComputedStyle(btn).display !== 'none';
  });
  await page.click('#to-camp-btn', { force: true });
  await page.waitForSelector('[data-testid="base-screen"]');
  await shot(page, '05_camp_mapping.png');

  // Module 2 focus 10s demo
  await page.click('.module-hud .icon-btn');
  await page.waitForSelector('[data-testid="home-screen"]');
  await page.click('[data-testid="mod-focus"]');
  await page.waitForSelector('[data-testid="focus-screen"]');
  await page.click('[data-testid="focus-dur-demo"]');
  await page.click('[data-testid="focus-start"]');
  await page.click('[data-testid="focus-home"]');
  await page.waitForSelector('[data-testid="focus-nudge"]');
  await page.click('[data-testid="focus-nudge"] .big-action-btn.gold');
  await page.waitForSelector('[data-testid="focus-done"]', { timeout: 15000 });
  await shot(page, '06_focus_mine.png');
  await page.click('[data-testid="focus-done"] .big-action-btn');

  // Module 3 theater
  await page.click('[data-testid="mod-theater"]');
  await page.click('[data-testid="story-blocks"]');
  await page.click('[data-testid="theater-next"]');
  await page.click('[data-testid="theater-next"]');
  await page.click('[data-testid="mind-read"]');
  await page.click('[data-testid="choice-empathy"]');
  await page.waitForSelector('[data-testid="theater-ending"]');
  await shot(page, '07_theater.png');
  await page.click('[data-testid="theater-ending"] .big-action-btn');
  await page.click('[data-testid="theater-screen"] .icon-btn');

  // Module 4 willpower
  await page.click('[data-testid="mod-base"]');
  await page.click('[data-testid="will-no-throw"]');
  await shot(page, '08_base_will.png');
  await page.click('[data-testid="base-screen"] .icon-btn');

  // Parent gate + weekly report
  await page.click('[data-testid="parent-entry"]');
  await page.waitForSelector('[data-testid="parent-gate"]');
  await shot(page, '09_parent_gate.png');
  const answerBtn = page.locator('[data-answer="1"]');
  await answerBtn.click();
  await page.waitForSelector('[data-testid="parent-space"]');
  await page.click('[data-testid="tab-report"]');
  await page.waitForSelector('[data-testid="weekly-report"]');
  await shot(page, '10_weekly_report.png');
  await page.click('[data-testid="tab-words"]');
  await shot(page, '11_parent_words.png');
  await page.click('[data-testid="parent-close"]');

  await browser.close();

  const realErrors = errors.filter((e) => !/AudioContext|NotAllowedError|speechSynthesis|vibrate/i.test(e));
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
