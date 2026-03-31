'use client'

import { useState } from 'react'
import { Heart, Tag, Edit } from 'lucide-react'
import AnnotationModal from './AnnotationModal'

interface Image {
  id: string
  file_url: string
  ai_description: string
  ai_metadata: any
  user_tags: string[]
  user_notes: string
}

interface Props {
  image: Image
}

export default function ImageCard({ image }: Props) {
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden mb-4">
      <img src={image.file_url} alt={image.ai_description} className="w-full h-auto" />
      <div className="p-4">
        <p className="text-sm text-gray-600 dark:text-gray-300">{image.ai_description}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {image.user_tags?.map(tag => (
            <span key={tag} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
              user:{tag}
            </span>
          ))}
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
            {image.ai_metadata?.garment_type}
          </span>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="mt-2 text-blue-600 hover:text-blue-800"
        >
          <Edit className="w-4 h-4 inline mr-1" />
          Annotate
        </button>
      </div>
      {showModal && (
        <AnnotationModal image={image} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}