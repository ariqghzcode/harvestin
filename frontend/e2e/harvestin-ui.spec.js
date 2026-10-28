const { test, expect } = require('@playwright/test');

test.describe('HarvestIn - E2E UI & User Journey Tests (Playwright)', () => {

  test.beforeEach(async ({ page }) => {
    // Handle dialog alerts automatically
    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('Flow 1: Header, Brand Identity & UMKM Business Location', async ({ page }) => {
    // Verify Page Title
    await expect(page).toHaveTitle(/HarvestIn/i);

    // Verify Brand Logo
    const brand = page.locator('header a');
    await expect(brand).toContainText('Harvest');
    await expect(brand).toContainText('In');

    // Verify B2B Badge
    const b2bBadge = page.locator('header span:has-text("B2B First Supplier")');
    await expect(b2bBadge).toBeVisible();

    // Verify Business Location text (Guest mode by default)
    const locationText = page.locator('#current-location-text');
    await expect(locationText).toContainText('Guest');
    await expect(locationText).toContainText('Bandung Kulon');

    // Verify Active Deal Notification Button
    const activeDealBtn = page.locator('#active-bid-button');
    await expect(activeDealBtn).toBeVisible();
  });

  test('Flow 2: Leaflet Proximity Map & Found Farmers Count', async ({ page }) => {
    // Check map container presence
    const mapContainer = page.locator('#map');
    await expect(mapContainer).toBeVisible();

    // Check Leaflet initialized
    await expect(page.locator('.leaflet-container')).toBeVisible();

    // Check dynamic found count display
    const foundCount = page.locator('#found-count');
    await expect(foundCount).toBeVisible();
    await expect(foundCount).not.toBeEmpty();
  });

  test('Flow 3: FilterBar Controls (Radius, Season Tabs, Category Dropdown, Reset)', async ({ page }) => {
    // 1. Radius Slider test
    const radiusSlider = page.locator('#radius-slider');
    await radiusSlider.evaluate((el) => {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      nativeSetter.call(el, '15');
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const radiusVal = page.locator('#radius-val');
    await expect(radiusVal).toContainText('15 km');

    // 2. Seasonality Tab test: Switch to Musiman (Pre-Order)
    const tabSeasonal = page.locator('#tab-seasonal');
    await tabSeasonal.click();
    await expect(tabSeasonal).toHaveClass(/text-emerald-800/);

    // 3. Switch back to Reguler
    const tabRegular = page.locator('#tab-regular');
    await tabRegular.click();
    await expect(tabRegular).toHaveClass(/text-emerald-800/);

    // 4. Category Dropdown test: Select Rempah
    const categoryFilter = page.locator('#category-filter');
    await categoryFilter.selectOption('rempah');
    await expect(categoryFilter).toHaveValue('rempah');

    // 5. Reset Filter test
    const resetBtn = page.locator('#btn-reset-filter');
    await resetBtn.click();
    await expect(radiusVal).toContainText('20 km');
  });

  test('Flow 4: inDrive Bidding & Deal Locked Journey', async ({ page }) => {
    // Open Deal Modal by clicking first "Tawar Harga →" or "Pre-Order Panen →" button
    const bidButtons = page.locator('button:has-text("Tawar Harga →"), button:has-text("Pre-Order Panen →")');
    await expect(bidButtons.first()).toBeVisible();
    await bidButtons.first().click();

    // Verify Deal Modal opens
    const dealModal = page.locator('#modal-deal');
    await expect(dealModal).toBeVisible();

    // Verify Commodity & Farmer info
    await expect(page.locator('#modal-deal-title')).toBeVisible();
    await expect(page.locator('#modal-base-price')).toBeVisible();

    // Fill in Custom Quantity (50 kg)
    const qtyInput = page.locator('#offer-qty');
    await qtyInput.fill('50');

    // Fill in Offered Price (Rp 31.000)
    const priceInput = page.locator('#offer-price');
    await priceInput.fill('31000');

    // Verify Total Calculation: 50 * 31,000 = Rp 1.550.000
    const calcTotal = page.locator('#calc-total');
    await expect(calcTotal).toContainText('1.550.000');

    // Submit Offer to Trigger Counter-Offer Simulation
    const submitBtn = page.locator('button:has-text("Kirim Penawaran ke WhatsApp Petani")');
    await submitBtn.click();

    // Verify Farmer Counter-Offer Box appears
    const counterBox = page.locator('#counter-offer-box');
    await expect(counterBox).toBeVisible({ timeout: 5000 });
    await expect(counterBox).toContainText('Respon Cepat Petani');

    // Click "Sepakati (Deal Locked)" button
    const acceptDealBtn = page.locator('button:has-text("Deal Locked")');
    await expect(acceptDealBtn).toBeVisible();
    await acceptDealBtn.click();

    // Verify modal closes after deal locked
    await expect(dealModal).not.toBeVisible({ timeout: 5000 });
  });

  test('Flow 5: Verified Review Modal & 3 Quality Criteria Breakdown', async ({ page }) => {
    // Click "Lihat Review" on first listing
    const reviewBtn = page.locator('button:has-text("Lihat Review")').first();
    await expect(reviewBtn).toBeVisible();
    await reviewBtn.click();

    // Verify Review Modal opens
    const reviewModal = page.locator('#modal-review');
    await expect(reviewModal).toBeVisible();

    // Verify 100% Pembeli Riil badge
    await expect(page.locator('span:has-text("100% Pembeli Riil")')).toBeVisible();

    // Verify 3 Quality Criteria headers are present
    await expect(page.locator('text=Kesegaran Produk')).toBeVisible();
    await expect(page.locator('text=Akurasi Grade Sortir')).toBeVisible();
    await expect(page.locator('text=Ketepatan Waktu')).toBeVisible();

    // Close Modal via close button
    const closeBtn = reviewModal.locator('button').first();
    await closeBtn.click();
    await expect(reviewModal).not.toBeVisible();
  });
});
