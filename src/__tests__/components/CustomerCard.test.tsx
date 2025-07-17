import { render, screen, fireEvent } from '@testing-library/react'
import CustomerCard from '@/components/customers/CustomerCard'

const mockCustomer = {
  id: '1',
  companyName: 'Test Company',
  contactPerson: 'John Doe',
  phone: '555-0123',
  notes: 'Test notes',
  address: {
    text: 'Test Address, Ankara',
    coordinates: { lat: 39.9208, lng: 32.8541 }
  },
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
}

describe('CustomerCard', () => {
  it('renders customer information correctly', () => {
    render(<CustomerCard customer={mockCustomer} />)
    
    expect(screen.getByText('Test Company')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('555-0123')).toBeInTheDocument()
    expect(screen.getByText('Test Address, Ankara')).toBeInTheDocument()
  })

  it('handles missing optional fields gracefully', () => {
    const customerWithoutOptionalFields = {
      ...mockCustomer,
      contactPerson: null,
      phone: null,
      notes: null
    }
    
    render(<CustomerCard customer={customerWithoutOptionalFields} />)
    
    expect(screen.getByText('Test Company')).toBeInTheDocument()
    expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
  })

  it('shows edit and delete buttons when onEdit and onDelete props are provided', () => {
    const onEdit = jest.fn()
    const onDelete = jest.fn()
    
    render(
      <CustomerCard 
        customer={mockCustomer} 
        onEdit={onEdit}
        onDelete={onDelete}
      />
    )
    
    const editButton = screen.getByRole('button', { name: /edit/i })
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    
    expect(editButton).toBeInTheDocument()
    expect(deleteButton).toBeInTheDocument()
    
    fireEvent.click(editButton)
    expect(onEdit).toHaveBeenCalledWith(mockCustomer)
    
    fireEvent.click(deleteButton)
    expect(onDelete).toHaveBeenCalledWith(mockCustomer.id)
  })

  it('is selectable when onSelect prop is provided', () => {
    const onSelect = jest.fn()
    
    render(
      <CustomerCard 
        customer={mockCustomer}
        onSelect={onSelect}
        isSelected={false}
      />
    )
    
    const card = screen.getByRole('button')
    fireEvent.click(card)
    
    expect(onSelect).toHaveBeenCalledWith(mockCustomer.id)
  })

  it('shows selected state correctly', () => {
    render(
      <CustomerCard 
        customer={mockCustomer}
        onSelect={jest.fn()}
        isSelected={true}
      />
    )
    
    const card = screen.getByRole('button')
    expect(card).toHaveClass('ring-2', 'ring-blue-500')
  })
})