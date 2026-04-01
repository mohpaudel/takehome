import ImageGrid from '@/components/ImageGrid'
import Filters from '@/components/Filters'

export default async function Dashboard() {

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Fashion Gallery</h1>
            <a href="/upload" className="bg-blue-600 text-white px-4 py-2 rounded">Upload</a>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Filters />
        <ImageGrid />
      </main>
    </div>
  )
}