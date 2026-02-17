import { chromium } from 'playwright';
import { promises as fs } from 'fs';

const screenshotDir = 'E:/안티그래비티/Atelier Mate (아뜰리에 메이트) 계산기/atelier-mate/playwright-screenshots';

async function main() {
  await fs.mkdir(screenshotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  // Collect console messages
  const consoleMessages = [];
  const consoleErrors = [];
  page.on('console', msg => {
    const text = `[${msg.type()}] ${msg.text()}`;
    consoleMessages.push(text);
    if (msg.type() === 'error') consoleErrors.push(text);
  });
  page.on('pageerror', err => {
    consoleErrors.push(`[pageerror] ${err.message}`);
  });

  console.log('=== Step 1: Navigate to main page ===');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${screenshotDir}/01-main-page.png`, fullPage: true });
  console.log('Screenshot saved: 01-main-page.png');

  // Print page title and visible text summary
  const title = await page.title();
  console.log('Page title:', title);
  const bodyText = await page.evaluate(() => document.body.innerText.substring(0, 500));
  console.log('Page text preview:', bodyText);

  console.log('\n=== Step 2: Click on "금융계산" tab ===');
  // Look for the tab
  const financialTab = page.getByText('금융계산');
  const tabCount = await financialTab.count();
  console.log('Found "금융계산" elements:', tabCount);
  if (tabCount > 0) {
    await financialTab.first().click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${screenshotDir}/02-after-financial-tab.png`, fullPage: true });
    console.log('Screenshot saved: 02-after-financial-tab.png');
    const bodyText2 = await page.evaluate(() => document.body.innerText.substring(0, 800));
    console.log('Page text after click:', bodyText2);
  } else {
    console.log('ERROR: Could not find "금융계산" tab!');
    // List all clickable elements
    const allText = await page.evaluate(() => {
      const els = document.querySelectorAll('button, a, [role="tab"]');
      return Array.from(els).map(e => e.innerText || e.textContent).join(' | ');
    });
    console.log('All clickable elements:', allText);
  }

  console.log('\n=== Step 3: Click on "예적금" sub-tab ===');
  const savingsTab = page.getByText('예적금');
  const savingsCount = await savingsTab.count();
  console.log('Found "예적금" elements:', savingsCount);
  if (savingsCount > 0) {
    await savingsTab.first().click();
    await page.waitForTimeout(1000);
  }

  console.log('\n=== Step 4: Fill in 예적금 fields ===');
  // Find all input fields
  const inputs = await page.locator('input').all();
  console.log('Number of input fields:', inputs.length);
  for (let i = 0; i < inputs.length; i++) {
    const placeholder = await inputs[i].getAttribute('placeholder');
    const name = await inputs[i].getAttribute('name');
    const id = await inputs[i].getAttribute('id');
    const value = await inputs[i].inputValue();
    console.log(`  Input[${i}]: placeholder="${placeholder}", name="${name}", id="${id}", value="${value}"`);
  }

  // Try to find principal field (원금)
  let principalFilled = false;
  const principalSelectors = [
    'input[placeholder*="원금"]',
    'input[placeholder*="납입"]',
    'input[name*="principal"]',
    'input[name*="amount"]',
    'input[id*="principal"]',
    'input[id*="amount"]',
  ];
  for (const sel of principalSelectors) {
    const el = page.locator(sel);
    if (await el.count() > 0) {
      await el.first().fill('1000000');
      console.log(`Filled principal with selector: ${sel}`);
      principalFilled = true;
      break;
    }
  }
  if (!principalFilled && inputs.length > 0) {
    await inputs[0].fill('1000000');
    console.log('Filled first input with 1000000 (fallback)');
  }

  // Try to find months field
  let monthsFilled = false;
  const monthsSelectors = [
    'input[placeholder*="기간"]',
    'input[placeholder*="개월"]',
    'input[name*="month"]',
    'input[name*="period"]',
    'input[id*="month"]',
    'input[id*="period"]',
  ];
  for (const sel of monthsSelectors) {
    const el = page.locator(sel);
    if (await el.count() > 0) {
      await el.first().fill('12');
      console.log(`Filled months with selector: ${sel}`);
      monthsFilled = true;
      break;
    }
  }
  if (!monthsFilled && inputs.length > 1) {
    await inputs[1].fill('12');
    console.log('Filled second input with 12 (fallback)');
  }

  // Try to find interest rate field
  let rateFilled = false;
  const rateSelectors = [
    'input[placeholder*="금리"]',
    'input[placeholder*="이율"]',
    'input[placeholder*="rate"]',
    'input[name*="rate"]',
    'input[name*="interest"]',
    'input[id*="rate"]',
    'input[id*="interest"]',
  ];
  for (const sel of rateSelectors) {
    const el = page.locator(sel);
    if (await el.count() > 0) {
      await el.first().fill('3.5');
      console.log(`Filled rate with selector: ${sel}`);
      rateFilled = true;
      break;
    }
  }
  if (!rateFilled && inputs.length > 2) {
    await inputs[2].fill('3.5');
    console.log('Filled third input with 3.5 (fallback)');
  }

  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${screenshotDir}/03-savings-filled.png`, fullPage: true });
  console.log('Screenshot saved: 03-savings-filled.png');

  const bodyText3 = await page.evaluate(() => document.body.innerText.substring(0, 1200));
  console.log('Page text after filling fields:', bodyText3);

  // Check for result card
  const resultTexts = ['결과', '이자', '만기', '원리금', '총 이자', '최종', '합계'];
  for (const rt of resultTexts) {
    const el = page.getByText(rt, { exact: false });
    const cnt = await el.count();
    if (cnt > 0) {
      console.log(`Found result-related text "${rt}": ${cnt} occurrences`);
    }
  }

  console.log('\n=== Step 5: Click "대출" sub-tab ===');
  const loanTab = page.getByText('대출');
  const loanCount = await loanTab.count();
  console.log('Found "대출" elements:', loanCount);
  if (loanCount > 0) {
    await loanTab.first().click();
    await page.waitForTimeout(1000);

    const loanInputs = await page.locator('input').all();
    console.log('Number of input fields in 대출 tab:', loanInputs.length);
    for (let i = 0; i < loanInputs.length; i++) {
      const placeholder = await loanInputs[i].getAttribute('placeholder');
      const name = await loanInputs[i].getAttribute('name');
      const id = await loanInputs[i].getAttribute('id');
      console.log(`  Input[${i}]: placeholder="${placeholder}", name="${name}", id="${id}"`);
    }

    // Fill loan fields - principal
    let loanPrincipalFilled = false;
    for (const sel of principalSelectors) {
      const el = page.locator(sel);
      if (await el.count() > 0) {
        await el.first().fill('100000000');
        console.log(`Filled loan principal with selector: ${sel}`);
        loanPrincipalFilled = true;
        break;
      }
    }
    if (!loanPrincipalFilled && loanInputs.length > 0) {
      await loanInputs[0].fill('100000000');
      console.log('Filled first loan input with 100000000 (fallback)');
    }

    // Fill rate
    let loanRateFilled = false;
    for (const sel of rateSelectors) {
      const el = page.locator(sel);
      if (await el.count() > 0) {
        await el.first().fill('5');
        console.log(`Filled loan rate with selector: ${sel}`);
        loanRateFilled = true;
        break;
      }
    }
    if (!loanRateFilled && loanInputs.length > 1) {
      await loanInputs[1].fill('5');
      console.log('Filled second loan input with 5 (fallback)');
    }

    // Fill months
    let loanMonthsFilled = false;
    for (const sel of monthsSelectors) {
      const el = page.locator(sel);
      if (await el.count() > 0) {
        await el.first().fill('12');
        console.log(`Filled loan months with selector: ${sel}`);
        loanMonthsFilled = true;
        break;
      }
    }
    if (!loanMonthsFilled && loanInputs.length > 2) {
      await loanInputs[2].fill('12');
      console.log('Filled third loan input with 12 (fallback)');
    }

    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${screenshotDir}/04-loan-filled.png`, fullPage: true });
    console.log('Screenshot saved: 04-loan-filled.png');

    const bodyText4 = await page.evaluate(() => document.body.innerText.substring(0, 1200));
    console.log('Page text after loan fill:', bodyText4);
  }

  console.log('\n=== Console Messages ===');
  console.log('All console messages:', consoleMessages.join('\n'));
  console.log('\nConsole ERRORS:', consoleErrors.length > 0 ? consoleErrors.join('\n') : '(none)');

  await browser.close();
  console.log('\nDone! Screenshots saved to:', screenshotDir);
}

main().catch(err => {
  console.error('Script error:', err);
  process.exit(1);
});
