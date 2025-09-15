'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { MapPin, Phone, Navigation, ArrowLeft, Search } from 'lucide-react';

interface Store {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone?: string;
  type: 'jan_aushadhi' | 'pharmacy';
  stock: string[];
  distance: number;
}

export default function StoresPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const medicine = searchParams.get('medicine') || '';

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          fetchStores(location.lat, location.lng);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Use default location (Delhi) if geolocation fails
          const defaultLocation = { lat: 28.6139, lng: 77.2090 };
          setUserLocation(defaultLocation);
          fetchStores(defaultLocation.lat, defaultLocation.lng);
        }
      );
    } else {
      // Use default location if geolocation not supported
      const defaultLocation = { lat: 28.6139, lng: 77.2090 };
      setUserLocation(defaultLocation);
      fetchStores(defaultLocation.lat, defaultLocation.lng);
    }
  }, []);

  const fetchStores = async (lat: number, lng: number, query?: string) => {
    try {
      const params = new URLSearchParams({
        lat: lat.toString(),
        lng: lng.toString(),
        radius: '50',
        limit: '20'
      });
      
      if (query) {
        params.append('q', query);
      }

      const response = await fetch(`/api/stores?${params.toString()}`);
      const data = await response.json();
      
      if (data.success) {
        setStores(data.stores);
      }
    } catch (error) {
      console.error('Error fetching stores:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    if (userLocation) {
      setIsLoading(true);
      fetchStores(userLocation.lat, userLocation.lng, searchQuery);
    }
  };

  const getDirections = (store: Store) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${store.latitude},${store.longitude}`;
    window.open(url, '_blank');
  };

  const callStore = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const hasStock = (store: Store) => {
    if (!medicine) return false;
    return store.stock.some(item => 
      item.toLowerCase().includes(medicine.toLowerCase()) ||
      medicine.toLowerCase().includes(item.toLowerCase())
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Finding nearby stores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="mr-4 p-2 hover:bg-gray-100 rounded-md"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-primary">GenRx</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Nearby Stores
          </h1>
          {medicine && (
            <p className="text-lg text-gray-600">
              Looking for: <span className="font-semibold">{medicine}</span>
            </p>
          )}
        </div>

        {/* Search */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stores by name or area..."
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-primary text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Store List */}
        <div className="space-y-4">
          {stores.map((store) => (
            <div key={store.id} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-xl font-semibold text-gray-900 mr-3">
                      {store.name}
                    </h3>
                    <span className={`text-xs font-medium px-2.5 py-0.5 rounded ${
                      store.type === 'jan_aushadhi'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {store.type === 'jan_aushadhi' ? 'Jan Aushadhi' : 'Pharmacy'}
                    </span>
                    {hasStock(store) && (
                      <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded ml-2">
                        In Stock
                      </span>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-4">
                    <div className="flex items-start mb-2">
                      <MapPin className="w-4 h-4 mr-2 mt-0.5 text-gray-400" />
                      <p>{store.address}</p>
                    </div>
                    <p className="font-medium text-gray-700">
                      Distance: {store.distance} km
                    </p>
                  </div>

                  {store.stock.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Available medicines:</p>
                      <div className="flex flex-wrap gap-2">
                        {store.stock.slice(0, 5).map((item, index) => (
                          <span
                            key={index}
                            className={`text-xs px-2 py-1 rounded ${
                              medicine && (
                                item.toLowerCase().includes(medicine.toLowerCase()) ||
                                medicine.toLowerCase().includes(item.toLowerCase())
                              )
                                ? 'bg-yellow-100 text-yellow-800 font-medium'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {item}
                          </span>
                        ))}
                        {store.stock.length > 5 && (
                          <span className="text-xs text-gray-500">
                            +{store.stock.length - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-4">
                <button
                  onClick={() => getDirections(store)}
                  className="flex items-center px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Directions
                </button>
                
                {store.phone && (
                  <button
                    onClick={() => callStore(store.phone!)}
                    className="flex items-center px-4 py-2 bg-secondary text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {stores.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <MapPin className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No stores found</h3>
            <p className="text-gray-600">
              Try adjusting your search or check back later as we add more stores.
            </p>
          </div>
        )}

        {/* Information Card */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">About Jan Aushadhi Stores</h4>
          <p className="text-sm text-blue-700">
            Jan Aushadhi stores are government-backed pharmacies that provide quality generic 
            medicines at affordable prices. They offer medicines that are 50-90% cheaper than 
            branded alternatives while maintaining the same quality and efficacy.
          </p>
        </div>
      </div>
    </div>
  );
}