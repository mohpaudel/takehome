'use client'

import { useState } from 'react'
import { useSupabase } from '@/components/SupabaseProvider'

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
  onClose: () => void
}

export default function AnnotationModal({ image, onClose }: Props) {
  const [tags, setTags] = useState(image.user_tags?.join(', ') || '')
  const [notes, setNotes] = useState(image.user_notes || '')
  const supabase = useSupabase()

  const handleSave = async () => {
    const tagArray = tags.split(',').map(t => t.trim()).filter(Boolean)
    await supabase.from('images').update({
      user_tags: tagArray,
      user_notes: notes,
    }).eq('id', image.id)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full">
        <h3 className="text-lg font-semibold mb-4">Annotate Image</h3>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 border rounded"
            rows={3}
          />
        </div>
        <div className="flex justify-end space-x-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
        </div>
      </div>
    </div>
  )
}