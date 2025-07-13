'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CustomerWithStops } from '@/lib/types';
import { CustomerForm } from '@/components/customers/CustomerForm';

export default function EditCustomerPage() {
  const params = useParams();
  const customerId = params.id as string;
  const [customer, setCustomer] = useState<CustomerWithStops | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomer();
  }, [customerId]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/customers/${customerId}`);
      const data = await response.json();
      
      if (response.ok) {
        setCustomer(data.customer);
      } else {
        setError(data.error || 'Müşteri bilgileri alınamadı');
      }
    } catch (error) {
      console.error('Error fetching customer:', error);
      setError('Müşteri bilgileri alınırken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error || 'Müşteri bulunamadı'}</div>
          <Link
            href="/customers"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Müşteri listesine dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center mb-2">
            <Link
              href={`/customers/${customer.id}`}
              className="text-gray-500 hover:text-gray-700 mr-3"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Müşteri Düzenle</h1>
          </div>
          <p className="text-gray-600">
            {customer.companyName} müşterisinin bilgilerini güncelleyin
          </p>
        </div>

        <CustomerForm customer={customer} isEdit={true} />
      </div>
    </div>
  );
}