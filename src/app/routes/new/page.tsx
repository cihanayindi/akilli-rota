'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CustomerListItem } from '@/lib/types';
import { RouteBuilder } from '@/components/routes/RouteBuilder';

function NewRouteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCustomerId = searchParams.get('customer');

  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/customers');
      const data = await response.json();
      
      if (response.ok) {
        setCustomers(data.customers);
      } else {
        setError('Müşteriler yüklenemedi');
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      setError('Müşteriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleRouteCreated = (routeId: string) => {
    router.push(`/routes/${routeId}`);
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

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button
            onClick={fetchCustomers}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="flex items-center mb-2">
          <Link
            href="/routes"
            className="text-gray-500 hover:text-gray-700 mr-3"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Yeni Rota Oluştur</h1>
        </div>
        <p className="text-gray-600">
          Müşterilerinizi seçin ve en verimli rotayı hesaplatın. Maksimum 12 durak ekleyebilirsiniz.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">
            Henüz müşteri bulunmuyor
          </div>
          <Link
            href="/customers/new"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            İlk müşteriyi ekleyin
          </Link>
        </div>
      ) : (
        <RouteBuilder
          customers={customers}
          preselectedCustomerId={preselectedCustomerId}
          onRouteCreated={handleRouteCreated}
        />
      )}
    </div>
  );
}

export default function NewRoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <NewRouteContent />
    </Suspense>
  );
}