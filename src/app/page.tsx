import Link from 'next/link'
import { Search, Camera, Mic } from 'lucide-react'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary">GenRx</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Smart Medicine, Smart Savings
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Find generic alternatives to branded medicines and save money
          </p>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
            <Link
              href="/lookup?mode=text"
              className="bg-primary text-white p-6 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Search className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-semibold mb-2">Find Generic</h3>
              <p className="text-sm">Search by medicine name</p>
            </Link>

            <Link
              href="/lookup?mode=camera"
              className="bg-secondary text-white p-6 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Camera className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-semibold mb-2">Scan Prescription</h3>
              <p className="text-sm">Upload or take a photo</p>
            </Link>

            <Link
              href="/lookup?mode=voice"
              className="bg-gray-600 text-white p-6 rounded-lg hover:bg-gray-700 transition-colors"
            >
              <Mic className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-semibold mb-2">Voice Input</h3>
              <p className="text-sm">Speak the medicine name</p>
            </Link>
          </div>

          {/* Trust Strip */}
          <div className="mt-12 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Data from Jan Aushadhi / CDSCO • Always consult your doctor before switching medicines
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}