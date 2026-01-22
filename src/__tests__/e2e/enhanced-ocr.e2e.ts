import { test, expect, Page } from '@playwright/test';

// Mock OCR API responses
const mockOCRResponse = {
  document_type: 'passport',
  fields: {
    surname: { value: 'SMITH', confidence: 0.95, source: 'mrz' },
    given_names: { value: 'JOHN DOE', confidence: 0.92, source: 'mrz' },
    passport_number: { value: 'P123456789', confidence: 0.98, source: 'mrz' },
    nationality: { value: 'CAN', confidence: 0.96, source: 'mrz' },
    date_of_birth: { value: '1990-01-01', confidence: 0.94, source: 'mrz' },
    sex: { value: 'M', confidence: 0.99, source: 'mrz' },
    place_of_birth: { value: 'TORONTO', confidence: 0.75, source: 'ocr' },
    date_of_issue: { value: '2020-01-01', confidence: 0.88, source: 'ocr' },
    date_of_expiry: { value: '2030-01-01', confidence: 0.97, source: 'mrz' },
  },
  mrz: {
    type: 'P',
    country_code: 'CAN',
    surname: 'SMITH',
    given_names: 'JOHN DOE',
    passport_number: 'P123456789',
    passport_number_check_digit: '1',
    nationality: 'CAN',
    date_of_birth: '900101',
    date_of_birth_check_digit: '1',
    sex: 'M',
    date_of_expiry: '300101',
    date_of_expiry_check_digit: '1',
    personal_number: '',
    personal_number_check_digit: '<',
    final_check_digit: '1',
  },
  quality_metrics: {
    overall_confidence: 0.92,
    fields_extracted: 9,
    fields_confident: 7,
    mrz_available: true,
    mrz_confidence: 0.96,
    ocr_confidence: 0.81,
    validation_used: true,
  },
  validation_info: {
    engines_used: {
      mrz: 'passport_mrz',
      ocr: 'tesseract',
      vision: 'google_vision',
    },
    validation_applied: true,
    validation_rules: {
      passport_number: true,
      date_format: true,
      mrz_checksum: true,
    },
  },
  processing_time: 2.34,
};

const mockLowConfidenceResponse = {
  document_type: 'passport',
  fields: {
    surname: { value: 'SMITH', confidence: 0.95, source: 'mrz' },
    given_names: { value: 'JOHN DOE', confidence: 0.92, source: 'mrz' },
    passport_number: { value: 'P123456789', confidence: 0.98, source: 'mrz' },
    nationality: { value: 'CAN', confidence: 0.96, source: 'mrz' },
    date_of_birth: { value: '1990-01-01', confidence: 0.94, source: 'mrz' },
    sex: { value: 'M', confidence: 0.99, source: 'mrz' },
    place_of_birth: { value: 'TORONTO', confidence: 0.45, source: 'ocr' }, // Low confidence
    date_of_issue: { value: '2020-01-01', confidence: 0.42, source: 'ocr' }, // Low confidence
    date_of_expiry: { value: '2030-01-01', confidence: 0.97, source: 'mrz' },
  },
  mrz: {
    type: 'P',
    country_code: 'CAN',
    surname: 'SMITH',
    given_names: 'JOHN DOE',
    passport_number: 'P123456789',
    passport_number_check_digit: '1',
    nationality: 'CAN',
    date_of_birth: '900101',
    date_of_birth_check_digit: '1',
    sex: 'M',
    date_of_expiry: '300101',
    date_of_expiry_check_digit: '1',
    personal_number: '',
    personal_number_check_digit: '<',
    final_check_digit: '1',
  },
  quality_metrics: {
    overall_confidence: 0.72, // Lower overall confidence
    fields_extracted: 9,
    fields_confident: 5, // Fewer confident fields
    mrz_available: true,
    mrz_confidence: 0.96,
    ocr_confidence: 0.68, // Lower OCR confidence
    validation_used: true,
  },
  validation_info: {
    engines_used: {
      mrz: 'passport_mrz',
      ocr: 'tesseract',
      vision: 'google_vision',
    },
    validation_applied: true,
    validation_rules: {
      passport_number: true,
      date_format: true,
      mrz_checksum: true,
    },
  },
  processing_time: 2.34,
};

const mockErrorResponse = {
  error: 'Failed to process passport image',
  message: 'Could not detect passport in the image. Please ensure the image is clear and the passport is fully visible.',
};

test.describe('Enhanced OCR Workflow', () => {
  let page: Page;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();

    // Mock API responses
    await page.route('/api/ocr-public', (route) => {
      const request = route.request();
      if (request.method() === 'POST') {
        // Check if we want to test error scenario
        const postData = request.postDataJSON();
        if (postData?.test_error) {
          route.fulfill({
            status: 400,
            contentType: 'application/json',
            body: JSON.stringify(mockErrorResponse),
          });
        } else if (postData?.test_low_confidence) {
          route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockLowConfidenceResponse),
          });
        } else {
          route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockOCRResponse),
          });
        }
      }
    });

    // Mock the validation endpoint
    await page.route('/api/ocr-public/validate', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          valid: true,
          errors: [],
        }),
      });
    });
  });

  test.afterEach(async () => {
    await page.close();
  });

  test('should display enhanced OCR toggle enabled by default', async ({ page }) => {
    await page.goto('/visa-application');

    // Check if enhanced OCR toggle exists and is enabled
    const toggle = page.locator('[data-testid="enhanced-ocr-toggle"]');
    await expect(toggle).toBeVisible();

    // Check that toggle is in enabled state
    const toggleInput = toggle.locator('input[type="checkbox"]');
    await expect(toggleInput).toBeChecked();

    // Check the toggle label mentions enhanced features
    const toggleLabel = page.locator('[data-testid="enhanced-ocr-label"]');
    await expect(toggleLabel).toContainText('Enhanced OCR');
    await expect(toggleLabel).toContainText('AI-powered');
  });

  test('should process passport with enhanced OCR and display results', async ({ page }) => {
    await page.goto('/visa-application');

    // Create a test file
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });

    // Upload passport image
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing to start
    await expect(page.locator('[data-testid="ocr-processing"]')).toBeVisible();

    // Wait for processing to complete
    await page.waitForTimeout(3000); // Simulate processing time

    // Verify enhanced OCR results are displayed
    await expect(page.locator('[data-testid="ocr-results"]')).toBeVisible();

    // Check confidence scores are displayed
    const confidenceBadges = page.locator('[data-testid="confidence-badge"]');
    await expect(confidenceBadges.first()).toBeVisible();

    // Check specific field confidence
    const surnameConfidence = page.locator('[data-testid="surname-confidence"]');
    await expect(surnameConfidence).toContainText('95%');

    // Check quality metrics are displayed
    const qualityMetrics = page.locator('[data-testid="quality-metrics"]');
    await expect(qualityMetrics).toBeVisible();
    await expect(qualityMetrics).toContainText('Overall Confidence');
    await expect(qualityMetrics).toContainText('92%');
    await expect(qualityMetrics).toContainText('Fields Extracted: 9');
    await expect(qualityMetrics).toContainText('MRZ Available: Yes');
    await expect(qualityMetrics).toContainText('Validation Used: Yes');
  });

  test('should display field sources with MRZ and OCR badges', async ({ page }) => {
    await page.goto('/visa-application');

    // Create and upload test file
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Check MRZ source badges
    const mrzBadges = page.locator('[data-testid="source-mrz"]');
    await expect(mrzBadges.first()).toBeVisible();
    await expect(mrzBadges.first()).toContainText('MRZ');

    // Check OCR source badges
    const ocrBadges = page.locator('[data-testid="source-ocr"]');
    await expect(ocrBadges.first()).toBeVisible();
    await expect(ocrBadges.first()).toContainText('OCR');

    // Verify MRZ fields have MRZ badges
    const passportNumberField = page.locator('[data-testid="passport-number-field"]');
    const passportNumberSource = passportNumberField.locator('[data-testid="field-source"]');
    await expect(passportNumberSource).toContainText('MRZ');

    // Verify OCR fields have OCR badges
    const placeOfBirthField = page.locator('[data-testid="place-of-birth-field"]');
    const placeOfBirthSource = placeOfBirthField.locator('[data-testid="field-source"]');
    await expect(placeOfBirthSource).toContainText('OCR');
  });

  test('should display low confidence warnings appropriately', async ({ page }) => {
    await page.goto('/visa-application');

    // Create test file with low confidence flag
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });

    const fileInput = page.locator('input[type="file"][accept*="image"]');

    // Mock low confidence response by modifying the request
    await page.evaluate(() => {
      const originalFetch = window.fetch;
      window.fetch = async (...args) => {
        if (args[0].includes('/api/ocr-public')) {
          const [url, options] = args;
          const body = JSON.parse(options.body);
          body.test_low_confidence = true;
          options.body = JSON.stringify(body);
        }
        return originalFetch(...args);
      };
    });

    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Check low confidence warnings are displayed
    const lowConfidenceWarnings = page.locator('[data-testid="low-confidence-warning"]');
    await expect(lowConfidenceWarnings.first()).toBeVisible();

    // Check specific low confidence fields
    const placeOfBirthField = page.locator('[data-testid="place-of-birth-field"]');
    const lowConfidenceBadge = placeOfBirthField.locator('[data-testid="low-confidence-badge"]');
    await expect(lowConfidenceBadge).toBeVisible();
    await expect(lowConfidenceBadge).toContainText('45%');

    // Check overall confidence warning
    const overallWarning = page.locator('[data-testid="overall-confidence-warning"]');
    await expect(overallWarning).toBeVisible();
    await expect(overallWarning).toContainText('72%');
    await expect(overallWarning).toContainText('review carefully');
  });

  test('should handle errors gracefully', async ({ page }) => {
    await page.goto('/visa-application');

    // Create test file
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });

    // Mock error response
    await page.evaluate(() => {
      const originalFetch = window.fetch;
      window.fetch = async (...args) => {
        if (args[0].includes('/api/ocr-public')) {
          const [url, options] = args;
          const body = JSON.parse(options.body);
          body.test_error = true;
          options.body = JSON.stringify(body);
        }
        return originalFetch(...args);
      };
    });

    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Check error message is displayed
    const errorMessage = page.locator('[data-testid="ocr-error"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Failed to process passport image');
    await expect(errorMessage).toContainText('Could not detect passport');

    // Check retry button is available
    const retryButton = page.locator('[data-testid="retry-ocr"]');
    await expect(retryButton).toBeVisible();
    await expect(retryButton).toContainText('Try Again');
  });

  test('should populate form fields after OCR completion', async ({ page }) => {
    await page.goto('/visa-application');

    // Create and upload test file
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Check form fields are populated with OCR results
    const surnameInput = page.locator('input[name="surname"]');
    await expect(surnameInput).toHaveValue('SMITH');

    const givenNamesInput = page.locator('input[name="given_names"]');
    await expect(givenNamesInput).toHaveValue('JOHN DOE');

    const passportNumberInput = page.locator('input[name="passport_number"]');
    await expect(passportNumberInput).toHaveValue('P123456789');

    const dateOfBirthInput = page.locator('input[name="date_of_birth"]');
    await expect(dateOfBirthInput).toHaveValue('1990-01-01');

    const nationalityInput = page.locator('input[name="nationality"]');
    await expect(nationalityInput).toHaveValue('CAN');
  });

  test('should allow users to toggle enhanced OCR on/off', async ({ page }) => {
    await page.goto('/visa-application');

    // Check toggle is initially enabled
    const toggleInput = page.locator('[data-testid="enhanced-ocr-toggle"] input');
    await expect(toggleInput).toBeChecked();

    // Toggle off enhanced OCR
    await toggleInput.click();
    await expect(toggleInput).not.toBeChecked();

    // Upload test file with enhanced OCR disabled
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Verify enhanced OCR features are not displayed
    const qualityMetrics = page.locator('[data-testid="quality-metrics"]');
    await expect(qualityMetrics).not.toBeVisible();

    const confidenceBadges = page.locator('[data-testid="confidence-badge"]');
    await expect(confidenceBadges).not.toBeVisible();

    const sourceBadges = page.locator('[data-testid="field-source"]');
    await expect(sourceBadges).not.toBeVisible();

    // But basic OCR results should still be available
    const surnameInput = page.locator('input[name="surname"]');
    await expect(surnameInput).toHaveValue('SMITH');
  });

  test('should show processing time and validation information', async ({ page }) => {
    await page.goto('/visa-application');

    // Upload test file
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Check processing time is displayed
    const processingTime = page.locator('[data-testid="processing-time"]');
    await expect(processingTime).toBeVisible();
    await expect(processingTime).toContainText('2.34 seconds');

    // Check validation info is displayed
    const validationInfo = page.locator('[data-testid="validation-info"]');
    await expect(validationInfo).toBeVisible();
    await expect(validationInfo).toContainText('MRZ Engine: passport_mrz');
    await expect(validationInfo).toContainText('OCR Engine: tesseract');
    await expect(validationInfo).toContainText('Vision Engine: google_vision');

    // Check validation rules status
    const validationRules = page.locator('[data-testid="validation-rules"]');
    await expect(validationRules).toBeVisible();
    await expect(validationRules).toContainText('Passport Number: ✓ Valid');
    await expect(validationRules).toContainText('Date Format: ✓ Valid');
    await expect(validationRules).toContainText('MRZ Checksum: ✓ Valid');
  });

  test('should handle file upload validation before OCR', async ({ page }) => {
    await page.goto('/visa-application');

    // Try to upload non-image file
    const textFileBuffer = Buffer.from('This is not an image');
    const textFile = new File([textFileBuffer], 'test.txt', { type: 'text/plain' });
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(textFile);

    // Check validation error
    const fileError = page.locator('[data-testid="file-validation-error"]');
    await expect(fileError).toBeVisible();
    await expect(fileError).toContainText('Please upload a valid image file');

    // Try oversized file (mock large file)
    const largeFileBuffer = Buffer.alloc(10 * 1024 * 1024); // 10MB
    const largeFile = new File([largeFileBuffer], 'large.jpg', { type: 'image/jpeg' });
    await fileInput.setInputFiles(largeFile);

    // Check size error
    const sizeError = page.locator('[data-testid="file-size-error"]');
    await expect(sizeError).toBeVisible();
    await expect(sizeError).toContainText('File size must be less than');
  });

  test('should allow manual field editing after OCR', async ({ page }) => {
    await page.goto('/visa-application');

    // Upload test file
    const testFileBuffer = Buffer.from('fake-passport-image-data');
    const testFile = new File([testFileBuffer], 'passport.jpg', { type: 'image/jpeg' });
    const fileInput = page.locator('input[type="file"][accept*="image"]');
    await fileInput.setInputFiles(testFile);

    // Wait for processing
    await page.waitForTimeout(3000);

    // Check fields are populated
    const surnameInput = page.locator('input[name="surname"]');
    await expect(surnameInput).toHaveValue('SMITH');

    // Edit a field manually
    await surnameInput.fill('JOHNSON');
    await expect(surnameInput).toHaveValue('JOHNSON');

    // Check that the field shows as manually edited
    const editedBadge = surnameInput.locator('[data-testid="field-edited"]');
    await expect(editedBadge).toBeVisible();
    await expect(editedBadge).toContainText('Edited');

    // Verify other fields remain unchanged
    const givenNamesInput = page.locator('input[name="given_names"]');
    await expect(givenNamesInput).toHaveValue('JOHN DOE');
  });
});