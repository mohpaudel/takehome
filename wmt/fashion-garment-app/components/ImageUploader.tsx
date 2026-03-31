'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Loader } from 'lucide-react'
import { useSupabase } from '@/components/SupabaseProvider'
import { useRouter } from 'next/navigation'

export default function ImageUploader() {
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const router = useRouter()
  const supabase = useSupabase()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxSize: 10 * 1024 * 1024,
    multiple: true,
  })

  const handleUpload = async () => {
    setUploading(true)
    for (const file of files) {
      const formData = new FormData()
      formData.append('image', file)
      await fetch('/api/classify', {
        method: 'POST',
        body: formData,
      })
    }
    setUploading(false)
    router.push('/dashboard')
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer ${
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-600">
          {isDragActive ? 'Drop the files here...' : 'Drag & drop images, or click to select'}
        </p>
      </div>
      {files.length > 0 && (
        <div className="mt-4">
          <ul className="space-y-2">
            {files.map((file, index) => (
              <li key={index} className="flex items-center space-x-2">
                <img src={URL.createObjectURL(file)} alt={file.name} className="w-16 h-16 object-cover rounded" />
                <span>{file.name}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded disabled:opacity-50 flex items-center justify-center"
          >
            {uploading ? <Loader className="animate-spin mr-2" /> : null}
            {uploading ? 'Uploading...' : 'Upload & Classify'}
          </button>
        </div>
      )}
    </div>
  )
}