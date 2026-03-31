import { describe, expect, it } from 'vitest'
import { parseClassification } from '../../lib/classification'

describe('parseClassification', () => {
  it('parses a valid JSON string that matches schema', () => {
    const input = JSON.stringify({
      description: 'A red cotton shirt with white stripes',
      metadata: {
        garment_type: 'shirt',
        style: 'casual',
        material: 'cotton',
        color_palette: ['red', 'white'],
        pattern: 'striped',
        season: 'summer',
        occasion: 'daily',
        consumer_profile: 'urban',
        trend_notes: 'retro vibes',
        location_context: {
          continent: 'Europe',
          country: 'France',
          city: 'Paris',
        },
      },
    })

    const parsed = parseClassification(input)
    expect(parsed.description).toBe('A red cotton shirt with white stripes')
    expect(parsed.metadata.garment_type).toBe('shirt')
    expect(parsed.metadata.location_context.city).toBe('Paris')
  })

  it('throws for invalid classification structure', () => {
    const input = JSON.stringify({ description: 'oops', metadata: { unknown: true } })
    expect(() => parseClassification(input)).toThrow()
  })

  it('throws for invalid JSON string', () => {
    expect(() => parseClassification('{bad-json}')).toThrow('Invalid JSON response')
  })
})
