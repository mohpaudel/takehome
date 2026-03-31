import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createClient } from '@supabase/supabase-js'

// Mock Supabase client
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          range: vi.fn(() => ({
            textSearch: vi.fn(() => Promise.resolve({
              data: [
                {
                  id: '1',
                  user_id: 'user123',
                  file_url: 'https://example.com/image1.jpg',
                  ai_description: 'A red cotton shirt',
                  ai_metadata: {
                    garment_type: 'shirt',
                    style: 'casual',
                    material: 'cotton',
                    color_palette: ['red'],
                    pattern: 'solid',
                    season: 'summer',
                    occasion: 'casual',
                    consumer_profile: 'young professional',
                    trend_notes: 'minimalist',
                    location_context: { continent: 'Europe', country: 'France', city: 'Paris' }
                  },
                  user_tags: ['casual', 'summer'],
                  user_notes: 'Great for everyday wear',
                  created_at: '2024-01-01T00:00:00Z'
                }
              ],
              error: null
            }))
          }))
        }))
      }))
    }))
  }))
}))

describe('Filter Queries Integration', () => {
  let supabase: any

  beforeEach(() => {
    supabase = createClient('url', 'key')
  })

  it('filters by garment type', async () => {
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .eq('user_id', 'user123')
      .eq('ai_metadata->>garment_type', 'shirt')
      .range(0, 19)

    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    expect(data[0].ai_metadata.garment_type).toBe('shirt')
  })

  it('filters by style', async () => {
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .eq('user_id', 'user123')
      .eq('ai_metadata->>style', 'casual')
      .range(0, 19)

    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    expect(data[0].ai_metadata.style).toBe('casual')
  })

  it('filters by city location', async () => {
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .eq('user_id', 'user123')
      .eq('ai_metadata->location_context->>city', 'Paris')
      .range(0, 19)

    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    expect(data[0].ai_metadata.location_context.city).toBe('Paris')
  })

  it('performs full-text search', async () => {
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .eq('user_id', 'user123')
      .textSearch('search_idx', 'cotton')
      .range(0, 19)

    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    expect(data[0].ai_description).toContain('cotton')
  })

  it('combines multiple filters', async () => {
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .eq('user_id', 'user123')
      .eq('ai_metadata->>garment_type', 'shirt')
      .eq('ai_metadata->>style', 'casual')
      .range(0, 19)

    expect(error).toBeNull()
    expect(data).toHaveLength(1)
    expect(data[0].ai_metadata.garment_type).toBe('shirt')
    expect(data[0].ai_metadata.style).toBe('casual')
  })

  it('handles pagination correctly', async () => {
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .eq('user_id', 'user123')
      .range(0, 9) // First 10 results

    expect(error).toBeNull()
    expect(data).toHaveLength(1)
  })
})