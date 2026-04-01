'use client'

import { useState, useEffect } from 'react'
import Masonry from 'react-masonry-css'
import InfiniteScroll from 'react-infinite-scroll-component'
import ImageCard from './ImageCard'

interface Image {
  id: string
  file_url: string
  ai_description: string
  ai_metadata: any
  user_tags: string[]
  user_notes: string
}

export default function ImageGrid() {
  const [images, setImages] = useState<Image[]>([])
  const [hasMore, setHasMore] = useState(true)
  const [offset, setOffset] = useState(0)

  const fetchImages = async () => {
    const res = await fetch(`/api/search?offset=${offset}&limit=20`)
    const data = await res.json()

    if (!Array.isArray(data)) {
      console.error('Expected image data array, got:', data)
      setHasMore(false)
      return
    }

    setImages(prev => [...prev, ...data])
    setOffset(prev => prev + 20)
    if (data.length < 20) setHasMore(false)
  }

  useEffect(() => {
    fetchImages()
  }, [])

  const breakpointColumnsObj = {
    default: 5,
    1100: 4,
    700: 3,
    500: 2,
  }

  return (
    <InfiniteScroll
      dataLength={images.length}
      next={fetchImages}
      hasMore={hasMore}
      loader={<h4>Loading...</h4>}
    >
      <Masonry
        breakpointCols={breakpointColumnsObj}
        className="my-masonry-grid"
        columnClassName="my-masonry-grid_column"
      >
        {images.map(image => (
          <ImageCard key={image.id} image={image} />
        ))}
      </Masonry>
    </InfiniteScroll>
  )
}