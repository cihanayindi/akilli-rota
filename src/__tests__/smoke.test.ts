/**
 * Smoke tests to verify basic application functionality
 */
describe('Application Smoke Tests', () => {
  it('should have correct package.json configuration', () => {
    const pkg = require('../../package.json')
    
    expect(pkg.name).toBe('akilli-rota')
    expect(pkg.scripts.dev).toBeDefined()
    expect(pkg.scripts.build).toBeDefined()
    expect(pkg.scripts.test).toBeDefined()
    expect(pkg.dependencies.next).toBeDefined()
    expect(pkg.dependencies.react).toBeDefined()
    expect(pkg.dependencies['@prisma/client']).toBeDefined()
  })

  it('should have required environment variables defined', () => {
    // These should be set in jest.setup.js for testing
    expect(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY).toBeDefined()
  })

  it('should have Google Maps API mocked correctly', () => {
    expect(global.google).toBeDefined()
    expect(global.google.maps).toBeDefined()
    expect(global.google.maps.Map).toBeDefined()
    expect(global.google.maps.DirectionsService).toBeDefined()
  })

  it('should have geolocation API mocked correctly', () => {
    expect(navigator.geolocation).toBeDefined()
    expect(navigator.geolocation.getCurrentPosition).toBeDefined()
  })
})