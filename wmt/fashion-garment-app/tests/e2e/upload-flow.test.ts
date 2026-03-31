import { test, expect } from '@playwright/test'

test.describe('Fashion Garment Upload Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock environment variables
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: { id: 'test-user-id' }
      }))
    })

    // Navigate to upload page
    await page.goto('/upload')
  })

  test('completes full upload → classify → search workflow', async ({ page }) => {
    // Mock file upload
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: 'test-fashion.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake-image-data')
    })

    // Mock the classify API response
    await page.route('/api/classify', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'test-image-id',
          user_id: 'test-user-id',
          file_url: 'https://example.com/test-image.jpg',
          ai_description: 'A beautiful summer dress with floral patterns',
          ai_metadata: {
            garment_type: 'dress',
            style: 'bohemian',
            material: 'cotton',
            color_palette: ['pink', 'white', 'green'],
            pattern: 'floral',
            season: 'summer',
            occasion: 'casual',
            consumer_profile: 'young professional',
            trend_notes: 'vintage revival',
            location_context: {
              continent: 'Europe',
              country: 'France',
              city: 'Paris'
            }
          },
          user_tags: [],
          user_notes: '',
          created_at: new Date().toISOString()
        })
      })
    })

    // Click upload button
    await page.click('button[type="submit"]')

    // Wait for success message
    await expect(page.locator('text=Upload successful')).toBeVisible()

    // Navigate to dashboard
    await page.goto('/dashboard')

    // Verify image appears in grid
    await expect(page.locator('text=A beautiful summer dress')).toBeVisible()

    // Test filtering by garment type
    await page.click('text=dress')
    await expect(page.locator('text=A beautiful summer dress')).toBeVisible()

    // Test search functionality
    const searchInput = page.locator('input[placeholder*="search"]')
    await searchInput.fill('floral')
    await expect(page.locator('text=A beautiful summer dress')).toBeVisible()

    // Test annotation modal
    await page.click('text=A beautiful summer dress')
    await expect(page.locator('text=Edit Annotations')).toBeVisible()

    // Add user tags
    await page.fill('input[placeholder*="tags"]', 'summer, floral, bohemian')
    await page.click('text=Save')

    // Verify tags were saved
    await expect(page.locator('text=summer')).toBeVisible()
    await expect(page.locator('text=floral')).toBeVisible()
  })

  test('handles upload errors gracefully', async ({ page }) => {
    // Mock file that's too large
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: 'large-image.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.alloc(20 * 1024 * 1024) // 20MB file
    })

    // Click upload button
    await page.click('button[type="submit"]')

    // Verify error message
    await expect(page.locator('text=File too large')).toBeVisible()
  })

  test('validates file types', async ({ page }) => {
    // Try to upload invalid file type
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: 'document.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('fake-pdf-data')
    })

    // Click upload button
    await page.click('button[type="submit"]')

    // Verify error message
    await expect(page.locator('text=Invalid file type')).toBeVisible()
  })

  test('shows loading states during classification', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: 'test-fashion.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('fake-image-data')
    })

    // Mock slow API response
    await page.route('/api/classify', async route => {
      await new Promise(resolve => setTimeout(resolve, 2000)) // 2 second delay
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'test-image-id',
          ai_description: 'Classified image',
          ai_metadata: { garment_type: 'shirt' }
        })
      })
    })

    // Click upload button
    await page.click('button[type="submit"]')

    // Verify loading state
    await expect(page.locator('text=Classifying...')).toBeVisible()

    // Wait for completion
    await expect(page.locator('text=Upload successful')).toBeVisible()
  })
})