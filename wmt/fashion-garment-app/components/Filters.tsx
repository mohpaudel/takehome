'use client'

import { useState, useEffect } from 'react'
import FilterChip from './FilterChip'

interface Filter {
  key: string
  value: string
  label: string
}

export default function Filters() {
  const [filters, setFilters] = useState<Filter[]>([])
  const [activeFilters, setActiveFilters] = useState<string[]>([])

  useEffect(() => {
    // Fetch unique values for filters
    const fetchFilters = async () => {
      const res = await fetch('/api/search?limit=1000')
      const data = await res.json()
      const garmentTypes = [...new Set(data.map((img: any) => img.ai_metadata?.garment_type).filter(Boolean))]
      const styles = [...new Set(data.map((img: any) => img.ai_metadata?.style).filter(Boolean))]
      const cities = [...new Set(data.map((img: any) => img.ai_metadata?.location_context?.city).filter(Boolean))]

      const allFilters = [
        ...garmentTypes.map(type => ({ key: 'type', value: String(type), label: String(type) })),
        ...styles.map(style => ({ key: 'style', value: String(style), label: String(style) })),
        ...cities.map(city => ({ key: 'city', value: String(city), label: String(city) })),
      ]
      setFilters(allFilters)
    }
    fetchFilters()
  }, [])

  const toggleFilter = (filterKey: string) => {
    setActiveFilters(prev =>
      prev.includes(filterKey) ? prev.filter(f => f !== filterKey) : [...prev, filterKey]
    )
  }

  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold mb-4">Filters</h2>
      <div className="flex flex-wrap gap-2">
        {filters.map(filter => (
          <FilterChip
            key={`${filter.key}-${filter.value}`}
            label={filter.label}
            active={activeFilters.includes(`${filter.key}-${filter.value}`)}
            onClick={() => toggleFilter(`${filter.key}-${filter.value}`)}
          />
        ))}
      </div>
    </div>
  )
}