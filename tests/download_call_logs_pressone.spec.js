import { test, expect } from '@playwright/test';

test('Downloading Call Logs from PressOne', async ({ page }) => {
  // Increase test timeout to handle slow networks
  test.setTimeout(300000); // 5 minutes
  await page.goto('https://pressone.africa/');
  await page.getByRole('link', { name: 'Login' }).click();
  await page.waitForURL('**/sign-in', { timeout: 15000 });
  await page.getByRole('textbox', { name: 'Enter your email address' }).click();
  await page.getByRole('textbox', { name: 'Enter your email address' }).fill('code2stories@gmail.com');
  await page.getByRole('textbox', { name: 'Enter a password' }).click();
  await page.getByRole('textbox', { name: 'Enter a password' }).fill('Secret12?');
  
  // Click login and wait for result
  await page.getByRole('button', { name: 'Complete sign in' }).click();

  // Wait for login to complete with multiple strategies
  let loginSuccessful = false;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // Check if page is still available
      if (page.isClosed()) {
        console.log('Page has been closed, stopping login attempts');
        break;
      }
      
      // Wait for navigation with longer timeout
      await page.waitForURL('**/managers/**', { 
        timeout: 60000,
        waitUntil: 'networkidle' 
      });
      loginSuccessful = true;
      break;
    } catch (error) {
      console.log(`Login attempt ${attempt}/${maxAttempts} timed out`);
      
      // Check if we're still on sign-in page
      const currentUrl = page.url();
      if (currentUrl.includes('sign-in')) {
        // Check if login is still processing
        const isProcessing = await page.locator('button:has-text("Complete sign in") >> progressbar').isVisible().catch(() => false);
        
        if (isProcessing && attempt < maxAttempts) {
          console.log('Login still processing, waiting longer...');
          continue; // Try again with longer timeout
        } else if (!isProcessing && attempt < maxAttempts) {
          // Login might have failed, try clicking again
          console.log('Retrying login...');
          try {
            await page.getByRole('button', { name: 'Complete sign in' }).click();
          } catch (clickError) {
            console.log('Error clicking login button, page may be closed:', clickError.message);
            break; // Exit the retry loop if page is closed
          }
          continue;
        }
      } else {
        // We're on a different page, might have succeeded
        loginSuccessful = true;
        break;
      }
    }
  }

  if (!loginSuccessful) {
    throw new Error('Login failed after multiple attempts - please check network connection and credentials');
  }

  // Verify we're in the right place
  const currentUrl = page.url();
  if (!currentUrl.includes('/managers')) {
    throw new Error(`Login may have failed - current URL: ${currentUrl}`);
  }
  
  // Navigate to Call Logs page directly
  await page.goto('https://web.pressone.africa/managers/call-records');
  await page.waitForSelector('button:has-text("Export CSV")', { timeout: 10000 });
  await page.getByRole('button', { name: 'Export CSV' }).click();
  await page.waitForSelector('[role="dialog"]', { timeout: 10000 });
  await page.locator('[role="dialog"] >> text="Last 7 days"').click();
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  await page.waitForTimeout(2000);
  await page.waitForSelector('button:has-text("Confirm"), [role="dialog"] button:has-text("Confirm")', { timeout: 15000 });
  
  // Try multiple selector approaches for the popup dialog button
  const confirmButton = page.locator('button:has-text("Confirm & Send"), button:has-text("Confirm and Send"), button:has-text("Confirm")').first();
  await confirmButton.waitFor({ timeout: 10000 });
  await confirmButton.click();
  // await page.pause() // Uncomment for debugging
});