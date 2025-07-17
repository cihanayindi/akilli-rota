import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/customers/route'

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  customer: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
}))

describe('/api/customers', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/customers', () => {
    it('should return customers list', async () => {
      const mockCustomers = [
        {
          id: '1',
          companyName: 'Test Company',
          contactPerson: 'John Doe',
          phone: '555-0123',
          address: { text: 'Test Address', coordinates: { lat: 39.9208, lng: 32.8541 } },
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]

      const { customer } = require('@/lib/prisma')
      customer.findMany.mockResolvedValue(mockCustomers)

      const request = new NextRequest('http://localhost:3000/api/customers')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.customers).toEqual(mockCustomers)
      expect(customer.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' }
      })
    })

    it('should handle search query', async () => {
      const { customer } = require('@/lib/prisma')
      customer.findMany.mockResolvedValue([])

      const request = new NextRequest('http://localhost:3000/api/customers?search=test')
      await GET(request)

      expect(customer.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { companyName: { contains: 'test', mode: 'insensitive' } },
            { contactPerson: { contains: 'test', mode: 'insensitive' } }
          ]
        },
        orderBy: { createdAt: 'desc' }
      })
    })
  })

  describe('POST /api/customers', () => {
    it('should create a new customer', async () => {
      const newCustomer = {
        companyName: 'New Company',
        contactPerson: 'Jane Doe',
        phone: '555-0456',
        address: {
          text: 'New Address',
          coordinates: { lat: 39.9208, lng: 32.8541 }
        }
      }

      const mockCreatedCustomer = {
        id: '2',
        ...newCustomer,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const { customer } = require('@/lib/prisma')
      customer.create.mockResolvedValue(mockCreatedCustomer)

      const request = new NextRequest('http://localhost:3000/api/customers', {
        method: 'POST',
        body: JSON.stringify(newCustomer),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.customer).toEqual(mockCreatedCustomer)
    })

    it('should validate required fields', async () => {
      const invalidCustomer = {
        contactPerson: 'Jane Doe',
        // Missing required companyName and address
      }

      const request = new NextRequest('http://localhost:3000/api/customers', {
        method: 'POST',
        body: JSON.stringify(invalidCustomer),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await POST(request)
      
      expect(response.status).toBe(400)
    })
  })
})