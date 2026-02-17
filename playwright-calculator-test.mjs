import { chromium } from 'playwright';
import { promises as fs } from 'fs';

const screenshotDir = 'E:/안티그래비티/Atelier Mate (아뜰리에 메이트) 계산기/atelier-mate/playwright-screenshots';

async function main() {
  await fs.mkdir(screenshotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(`[error] ${msg.text()}`);
  });
  page.on('pageerror', err => {
    consoleErrors.push(`[pageerror] ${err.message}`);
  });

  // ===== Step 1: Main page screenshot =====
  console.log('=== Step 1: Navigate to main page ===');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${screenshotDir}/calc-01-main-page.png`, fullPage: true });
  console.log('Screenshot saved: calc-01-main-page.png');

  const title = await page.title();
  console.log('Page title:', title);

  // Check all navigation tabs
  const allTabsText = await page.evaluate(() => {
    const els = document.querySelectorAll('button, a, [role="tab"], nav *');
    return Array.from(els).map(e => (e.innerText || e.textContent || '').trim()).filter(t => t.length > 0);
  });
  console.log('All navigation elements text:', allTabsText.join(' | '));

  // Check specifically for the four tabs
  const tabsToCheck = ['단위변환', '계산기', '금융계산', 'D-Day'];
  for (const tab of tabsToCheck) {
    const el = page.getByText(tab, { exact: false });
    const cnt = await el.count();
    console.log(`Tab "${tab}": ${cnt > 0 ? 'FOUND' : 'NOT FOUND'} (count: ${cnt})`);
  }

  // ===== Step 2: Click on "계산기" tab =====
  console.log('\n=== Step 2: Click on "계산기" tab ===');
  const calcTab = page.getByText('계산기', { exact: false });
  const calcTabCount = await calcTab.count();
  console.log(`Found "계산기" elements: ${calcTabCount}`);

  if (calcTabCount > 0) {
    await calcTab.first().click();
    await page.waitForTimeout(1000);
    console.log('Clicked "계산기" tab');
  } else {
    console.log('ERROR: "계산기" tab not found!');
    // Try by role
    const tabByRole = page.getByRole('tab', { name: '계산기' });
    const roleCount = await tabByRole.count();
    console.log(`By role "tab" with name "계산기": ${roleCount}`);
    if (roleCount > 0) {
      await tabByRole.click();
      await page.waitForTimeout(1000);
    }
  }

  // ===== Step 3: Screenshot of calculator =====
  console.log('\n=== Step 3: Screenshot of calculator ===');
  await page.screenshot({ path: `${screenshotDir}/calc-02-calculator-tab.png`, fullPage: true });
  console.log('Screenshot saved: calc-02-calculator-tab.png');

  const calcPageText = await page.evaluate(() => document.body.innerText.substring(0, 800));
  console.log('Calculator page text:', calcPageText);

  // Describe what we see (buttons, display)
  const allButtons = await page.evaluate(() => {
    const btns = document.querySelectorAll('button');
    return Array.from(btns).map(b => (b.innerText || b.textContent || '').trim()).filter(t => t.length > 0);
  });
  console.log('All buttons visible:', allButtons.join(' | '));

  // ===== Step 4: Test addition: 123 + 456 = 579 =====
  console.log('\n=== Step 4: Test 123 + 456 = 579 ===');

  // Helper to click a calculator button by its text
  async function clickCalcButton(text) {
    // Try exact match first
    const btn = page.locator('button').filter({ hasText: new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });
    const cnt = await btn.count();
    if (cnt > 0) {
      await btn.first().click();
      await page.waitForTimeout(150);
      console.log(`  Clicked button: "${text}"`);
      return true;
    }
    // Try partial text
    const btn2 = page.getByText(text, { exact: true });
    const cnt2 = await btn2.count();
    if (cnt2 > 0) {
      await btn2.first().click();
      await page.waitForTimeout(150);
      console.log(`  Clicked button (exact text): "${text}"`);
      return true;
    }
    console.log(`  WARNING: Button "${text}" not found`);
    return false;
  }

  // Get display value
  async function getDisplay() {
    // Try various display selectors
    const selectors = [
      '[data-testid="display"]',
      '.display',
      '.calculator-display',
      'input[readonly]',
      'input[disabled]',
      '.result',
      '.screen',
    ];
    for (const sel of selectors) {
      const el = page.locator(sel);
      if (await el.count() > 0) {
        const val = await el.first().innerText().catch(() => null) || await el.first().inputValue().catch(() => null);
        if (val !== null) return val;
      }
    }
    // Try getting the display from any div that might show numbers
    const displayText = await page.evaluate(() => {
      // Look for elements that look like a calculator display
      const allEls = document.querySelectorAll('div, span, p, input');
      for (const el of allEls) {
        const text = (el.innerText || el.value || '').trim();
        if (/^[\d\s\+\-\*\/\.\,]+$/.test(text) && text.length > 0 && text.length < 30) {
          return `${el.tagName}[${el.className}]: ${text}`;
        }
      }
      return 'Display not found';
    });
    return displayText;
  }

  // Click 1, 2, 3
  await clickCalcButton('1');
  await clickCalcButton('2');
  await clickCalcButton('3');
  let display = await getDisplay();
  console.log('Display after "123":', display);

  // Click +
  await clickCalcButton('+');
  display = await getDisplay();
  console.log('Display after "+":', display);

  // Click 4, 5, 6
  await clickCalcButton('4');
  await clickCalcButton('5');
  await clickCalcButton('6');
  display = await getDisplay();
  console.log('Display after "456":', display);

  // Click =
  await clickCalcButton('=');
  display = await getDisplay();
  console.log('Display after "=":', display);

  await page.screenshot({ path: `${screenshotDir}/calc-03-addition-result.png`, fullPage: true });
  console.log('Screenshot saved: calc-03-addition-result.png');

  const addResultText = await page.evaluate(() => document.body.innerText.substring(0, 500));
  console.log('Page text after addition:', addResultText);

  // ===== Step 5: Test multiplication: C → 15 × 3 = 45 =====
  console.log('\n=== Step 5: Test 15 × 3 = 45 (multiplication) ===');

  // Click C (clear)
  let cleared = false;
  for (const clearText of ['C', 'AC', 'CE', 'Clear', 'c']) {
    const btn = page.locator('button').filter({ hasText: new RegExp(`^${clearText}$`, 'i') });
    if (await btn.count() > 0) {
      await btn.first().click();
      await page.waitForTimeout(150);
      console.log(`  Clicked clear button: "${clearText}"`);
      cleared = true;
      break;
    }
  }
  if (!cleared) {
    console.log('WARNING: Could not find clear button');
  }

  display = await getDisplay();
  console.log('Display after C:', display);

  // Click 1, 5
  await clickCalcButton('1');
  await clickCalcButton('5');
  display = await getDisplay();
  console.log('Display after "15":', display);

  // Click × (multiplication)
  let multClicked = false;
  for (const multText of ['×', '*', 'x', 'X', '✕', '×']) {
    const btn = page.locator('button').filter({ hasText: new RegExp(`^[${multText}]$`) });
    if (await btn.count() > 0) {
      await btn.first().click();
      await page.waitForTimeout(150);
      console.log(`  Clicked multiply button: "${multText}"`);
      multClicked = true;
      break;
    }
  }
  if (!multClicked) {
    // Try getByText
    for (const multText of ['×', '*', 'x']) {
      const btn = page.getByText(multText, { exact: true });
      if (await btn.count() > 0) {
        await btn.first().click();
        await page.waitForTimeout(150);
        console.log(`  Clicked multiply (getByText): "${multText}"`);
        multClicked = true;
        break;
      }
    }
  }
  if (!multClicked) {
    console.log('WARNING: Could not find multiplication button');
  }

  display = await getDisplay();
  console.log('Display after "×":', display);

  // Click 3
  await clickCalcButton('3');
  display = await getDisplay();
  console.log('Display after "3":', display);

  // Click =
  await clickCalcButton('=');
  display = await getDisplay();
  console.log('Display after "=" (multiply):', display);

  await page.screenshot({ path: `${screenshotDir}/calc-04-multiplication-result.png`, fullPage: true });
  console.log('Screenshot saved: calc-04-multiplication-result.png');

  const multResultText = await page.evaluate(() => document.body.innerText.substring(0, 500));
  console.log('Page text after multiplication:', multResultText);

  // ===== Final analysis =====
  console.log('\n=== Final: Check all four tabs ===');
  for (const tab of ['단위변환', '계산기', '금융계산', 'D-Day']) {
    const el = page.getByText(tab, { exact: false });
    const cnt = await el.count();
    console.log(`Tab "${tab}": ${cnt > 0 ? 'VISIBLE' : 'NOT FOUND'}`);
  }

  console.log('\n=== Console Errors ===');
  if (consoleErrors.length === 0) {
    console.log('(none)');
  } else {
    consoleErrors.forEach(e => console.log(e));
  }

  await browser.close();
  console.log('\nDone! Screenshots saved to:', screenshotDir);
}

main().catch(err => {
  console.error('Script error:', err);
  process.exit(1);
});
