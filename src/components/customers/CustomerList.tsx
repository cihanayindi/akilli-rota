'use client';

// import Link from 'next/link';
import { CustomerListItem } from '@/lib/types';
import { CustomerCard } from './CustomerCard';

interface CustomerListProps {
  customers: CustomerListItem[];
  onDelete: (customerId: string) => void;
}

export function CustomerList({ customers, onDelete }: CustomerListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {customers.map((customer) => (
        <CustomerCard
          key={customer.id}
          customer={customer}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}