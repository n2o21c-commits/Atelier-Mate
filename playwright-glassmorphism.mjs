import { chromium } from 'playwright';
import { promises as fs } from 'fs';

const screenshotDir = 'E:/안티그래비티/Atelier Mate (아뜰리에 메이트) 계산기/atelier-mate/playwright-screenshots';

async function main() {
  await fs.mkdir(screenshotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:5173 ...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });

  // Wait 2 seconds for the page to fully load
  await page.waitForTimeout(2000);

  const screenshot1 = `${screenshotDir}/glassmorphism-result.png`;
  await page.screenshot({ path: screenshot1, fullPage: true });
  console.log('Screenshot 1 saved:', screenshot1);

  // Find and click the "계산기" tab
  console.log('Looking for "계산기" tab...');
  const allButtons = await page.evaluate(() => {
    const els = document.querySelectorAll('button, a, [role="tab"], nav a, .tab');
    return Array.from(els).map(e => ({ text: (e.innerText || e.textContent || '').trim(), tag: e.tagName }));
  });
  console.log('Clickable elements:', JSON.stringify(allButtons));

  const calculatorTab = page.getByText('계산기', { exact: false });
  const count = await calculatorTab.count();
  console.log(`Found "계산기" elements: ${count}`);

  if (count > 0) {
    await calculatorTab.first().click();
    await page.waitForTimeout(1500);
  } else {
    // Try role=tab
    const tabs = await page.locator('[role="tab"]').all();
    console.log('Tab elements count:', tabs.length);
    for (const tab of tabs) {
      const text = await tab.innerText();
      console.log('Tab text:', text);
      if (text.includes('계산기')) {
        await tab.click();
        await page.waitForTimeout(1500);
        break;
      }
    }
  }

  const screenshot2 = `${screenshotDir}/glassmorphism-calculator.png`;
  await page.screenshot({ path: screenshot2, fullPage: true });
  console.log('Screenshot 2 saved:', screenshot2);

  await browser.close();
  console.log('\nDone!');
  console.log('Screenshot 1:', screenshot1);
  console.log('Screenshot 2:', screenshot2);
}

main().catch(err => {
  console.error('Script error:', err);
  process.exit(1);
});
