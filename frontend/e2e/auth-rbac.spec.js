const { test, expect } = require('@playwright/test');

test.describe('HarvestIn - Authentication & RBAC User Journey Tests (Playwright)', () => {

  test.beforeEach(async ({ page }) => {
    // Clear localStorage to start clean
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForLoadState('networkidle');
  });

  test('Flow 1: Click Masuk / Daftar button navigates directly to full /login page and switches tabs', async ({ page }) => {
    // Click Masuk / Daftar button in Header
    const authBtn = page.locator('header button:has-text("Masuk / Daftar")');
    await expect(authBtn).toBeVisible();
    await authBtn.click();

    // Verify Direct Navigation to Full /login Page (No Modals)
    await page.waitForURL('**/login', { timeout: 10000 });
    await expect(page.locator('h1')).toContainText('Bergabung dengan HarvestIn');
    await expect(page.locator('h2:has-text("Masuk ke HarvestIn")')).toBeVisible();

    // Switch to Register tab
    const registerTab = page.locator('button:has-text("Daftar (Register)")');
    await registerTab.click();
    await expect(page.locator('h2:has-text("Buat Akun Kemitraan")')).toBeVisible();

    // Switch back to Login tab
    const loginTab = page.locator('button:has-text("Masuk (Login)")');
    await loginTab.click();
    await expect(page.locator('h2:has-text("Masuk ke HarvestIn")')).toBeVisible();
  });

  test('Flow 2: 1-Click Demo Login as UMKM (Role: umkm)', async ({ page }) => {
    // Click Masuk / Daftar
    await page.locator('header button:has-text("Masuk / Daftar")').click();
    await page.waitForURL('**/login', { timeout: 10000 });

    // Click Demo UMKM
    const demoUmkmBtn = page.locator('button:has-text("Demo UMKM")');
    await demoUmkmBtn.click();

    // Verify inputs populated
    await expect(page.locator('#login-email')).toHaveValue('busiti@warung.id');

    // Click Masuk Sekarang
    await page.locator('button[type="submit"]:has-text("Masuk Sekarang")').click();

    // Verify redirected back to home with authenticated UMKM header state
    await page.waitForURL('/', { timeout: 10000 });
    const roleBadge = page.locator('header span:has-text("umkm")');
    await expect(roleBadge).toBeVisible();

    const logoutBtn = page.locator('header button:has-text("Keluar")');
    await expect(logoutBtn).toBeVisible();

    // Test Logout
    await logoutBtn.click();
    await expect(page.locator('header button:has-text("Masuk / Daftar")')).toBeVisible();
  });

  test('Flow 3: 1-Click Demo Login as Farmer (Role: farmer)', async ({ page }) => {
    // Click Masuk / Daftar
    await page.locator('header button:has-text("Masuk / Daftar")').click();
    await page.waitForURL('**/login', { timeout: 10000 });

    // Click Demo Petani
    await page.locator('button:has-text("Demo Petani")').click();
    await expect(page.locator('#login-email')).toHaveValue('pakasepridwan@petani.id');

    // Submit login
    await page.locator('button[type="submit"]:has-text("Masuk Sekarang")').click();

    // Verify farmer role badge in header after redirect
    await page.waitForURL('/', { timeout: 10000 });
    const roleBadge = page.locator('header span:has-text("farmer")');
    await expect(roleBadge).toBeVisible();
    await expect(page.locator('header p:has-text("Petani Pemasok")')).toBeVisible();
  });

  test('Flow 4: Registration as New UMKM Account', async ({ page }) => {
    // Go to register page
    await page.goto('/login?mode=register');
    await page.waitForLoadState('networkidle');

    const randomSuffix = Math.floor(Math.random() * 900000) + 100000;
    const testEmail = `umkm_test_${randomSuffix}@warung.id`;

    // Fill form
    await page.locator('#nama').fill('Bu Nina Katering');
    await page.locator('#whatsapp').fill(`0812${randomSuffix}`);
    await page.locator('#email').fill(testEmail);
    await page.locator('#password').fill('Password123!');
    await page.locator('#business-name').fill('Katering Bu Nina Sejahtera');
    await page.locator('#lokasi').fill('Sukajadi');

    // Click register
    await page.locator('button[type="submit"]:has-text("Daftar Sekarang")').click();

    // Verify redirected and logged in
    await page.waitForURL('/', { timeout: 10000 });
    await expect(page.locator('header p:has-text("Bu Nina Katering")')).toBeVisible();
    await expect(page.locator('header span:has-text("umkm")')).toBeVisible();
  });

  test('Flow 5: Dedicated /login page matching login_template and Harvest.png illustration', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Verify Title & Brand Header
    await expect(page.locator('h1')).toContainText('Bergabung dengan HarvestIn');
    await expect(page.locator('text=Platform B2B Agrikultur Terbuka #1 Indonesia')).toBeVisible();
    await expect(page.locator('text=100% Bebas Tengkulak')).toBeVisible();

    // Verify Harvest.png illustration from login_template
    const illustrationImg = page.locator('img[src="/Harvest.png"]');
    await expect(illustrationImg).toBeVisible();

    // Verify 3 Stats Cards
    await expect(page.locator('text=850+')).toBeVisible();
    await expect(page.locator('text=1.400+')).toBeVisible();
    await expect(page.locator('text=Rp0')).toBeVisible();

    // Verify Role Selector Cards (#card-buyer & #card-farmer)
    const cardBuyer = page.locator('#card-buyer');
    const cardFarmer = page.locator('#card-farmer');
    await expect(cardBuyer).toBeVisible();
    await expect(cardFarmer).toBeVisible();

    // Test Role Switching
    await cardFarmer.click();
    await expect(cardFarmer).toHaveClass(/border-emerald-600/);

    await cardBuyer.click();
    await expect(cardBuyer).toHaveClass(/border-emerald-600/);

    // Test 1-Click Demo Login on Full Page
    const demoBtn = page.locator('button:has-text("Demo UMKM")');
    await expect(demoBtn).toBeVisible();
    await demoBtn.click();

    // Submit Login
    const submitBtn = page.locator('button[type="submit"]:has-text("Masuk Sekarang")');
    await submitBtn.click();

    // Verify Redirect to Home with Authenticated Header
    await page.waitForURL('/', { timeout: 10000 });
    await expect(page.locator('header span:has-text("umkm")')).toBeVisible();
  });

  test('Flow 6: Dedicated /register page with role fields and WhatsApp +62 prefix', async ({ page }) => {
    await page.goto('/login?mode=register');
    await page.waitForLoadState('networkidle');

    // Verify Register Mode Header
    await expect(page.locator('text=Langkah 1 dari 2')).toBeVisible();
    await expect(page.locator('h2:has-text("Buat Akun Kemitraan")')).toBeVisible();

    // Verify WhatsApp +62 prefix and Trust Line
    await expect(page.locator('text=🇮🇩 +62')).toBeVisible();
    await expect(page.locator('text=Nomor WhatsApp hanya dibagikan setelah pesanan dibuat.')).toBeVisible();

    // Verify Map Pin Picker
    await expect(page.locator('button:has-text("Pilih di Peta")')).toBeVisible();

    // Verify Terms Checkbox
    const termsCheckbox = page.locator('input[type="checkbox"]');
    await expect(termsCheckbox).toBeChecked();
  });
});
