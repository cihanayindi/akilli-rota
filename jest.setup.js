import '@testing-library/jest-dom'

// Mock Google Maps JavaScript API
global.google = {
  maps: {
    Map: jest.fn(() => ({
      setCenter: jest.fn(),
      setZoom: jest.fn(),
      addListener: jest.fn(),
    })),
    Marker: jest.fn(() => ({
      setPosition: jest.fn(),
      setMap: jest.fn(),
    })),
    InfoWindow: jest.fn(() => ({
      open: jest.fn(),
      close: jest.fn(),
    })),
    DirectionsService: jest.fn(() => ({
      route: jest.fn((request, callback) => {
        callback({
          routes: [{ 
            overview_path: [],
            legs: [{ distance: { value: 1000 }, duration: { value: 600 } }]
          }]
        }, 'OK')
      })
    })),
    DirectionsRenderer: jest.fn(() => ({
      setDirections: jest.fn(),
      setMap: jest.fn(),
    })),
    places: {
      AutocompleteService: jest.fn(),
      PlacesService: jest.fn(),
    },
    geometry: {
      spherical: {
        computeDistanceBetween: jest.fn(() => 1000),
      }
    }
  }
}

// Mock geolocation
Object.defineProperty(global.navigator, 'geolocation', {
  value: {
    getCurrentPosition: jest.fn((success) => success({
      coords: {
        latitude: 39.9208,
        longitude: 32.8541,
      }
    })),
  },
  writable: true,
})

// Mock fetch
global.fetch = jest.fn()

// Mock environment variables
process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = 'test-api-key'