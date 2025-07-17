import { GoogleMapsService } from '@/lib/services/google-maps'

describe('GoogleMapsService', () => {
  let service: GoogleMapsService

  beforeEach(() => {
    service = new GoogleMapsService()
    // Mock fetch for API calls
    global.fetch = jest.fn()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('geocodeAddress', () => {
    it('should geocode an address successfully', async () => {
      const mockResponse = {
        results: [{
          geometry: {
            location: { lat: 39.9208, lng: 32.8541 }
          },
          formatted_address: 'Ankara, Turkey'
        }],
        status: 'OK'
      }

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        json: () => Promise.resolve(mockResponse)
      })

      const result = await service.geocodeAddress('Ankara, Turkey')

      expect(result).toEqual({
        coordinates: { lat: 39.9208, lng: 32.8541 },
        formattedAddress: 'Ankara, Turkey'
      })
    })

    it('should handle geocoding errors', async () => {
      const mockResponse = {
        results: [],
        status: 'ZERO_RESULTS'
      }

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        json: () => Promise.resolve(mockResponse)
      })

      await expect(service.geocodeAddress('Invalid Address'))
        .rejects.toThrow('Address not found')
    })
  })

  describe('reverseGeocode', () => {
    it('should reverse geocode coordinates successfully', async () => {
      const mockResponse = {
        results: [{
          formatted_address: 'Ankara, Turkey'
        }],
        status: 'OK'
      }

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        json: () => Promise.resolve(mockResponse)
      })

      const result = await service.reverseGeocode({ lat: 39.9208, lng: 32.8541 })

      expect(result).toBe('Ankara, Turkey')
    })
  })

  describe('optimizeRoute', () => {
    it('should optimize a route with multiple waypoints', async () => {
      const mockResponse = {
        routes: [{
          overview_polyline: { points: 'encoded_polyline' },
          legs: [
            { 
              distance: { value: 1000 }, 
              duration: { value: 600 },
              start_address: 'Start',
              end_address: 'Waypoint 1'
            },
            {
              distance: { value: 1500 },
              duration: { value: 900 },
              start_address: 'Waypoint 1',
              end_address: 'End'
            }
          ],
          waypoint_order: [0]
        }],
        status: 'OK'
      }

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        json: () => Promise.resolve(mockResponse)
      })

      const start = { lat: 39.9208, lng: 32.8541 }
      const waypoints = [{ lat: 39.9300, lng: 32.8600 }]
      const end = { lat: 39.9400, lng: 32.8700 }

      const result = await service.optimizeRoute(start, waypoints, end)

      expect(result).toEqual({
        distance: 2500,
        duration: 1500,
        optimizedOrder: [0],
        polyline: 'encoded_polyline'
      })
    })

    it('should handle route optimization errors', async () => {
      const mockResponse = {
        status: 'NOT_FOUND'
      }

      ;(global.fetch as jest.Mock).mockResolvedValueOnce({
        json: () => Promise.resolve(mockResponse)
      })

      const start = { lat: 39.9208, lng: 32.8541 }
      const waypoints = [{ lat: 39.9300, lng: 32.8600 }]
      const end = { lat: 39.9400, lng: 32.8700 }

      await expect(service.optimizeRoute(start, waypoints, end))
        .rejects.toThrow('Route optimization failed')
    })
  })

  describe('calculateDistance', () => {
    it('should calculate distance between two points', () => {
      const point1 = { lat: 39.9208, lng: 32.8541 }
      const point2 = { lat: 39.9300, lng: 32.8600 }

      // Mock the spherical geometry calculation
      global.google.maps.geometry.spherical.computeDistanceBetween
        .mockReturnValue(1234.56)

      const distance = service.calculateDistance(point1, point2)

      expect(distance).toBe(1.23) // rounded to 2 decimal places in km
    })
  })
})