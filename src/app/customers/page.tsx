'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CustomerListItem, CustomerPriority } from '@/lib/types';
import { CustomerList } from '@/components/customers/CustomerList';
import { SearchFilter } from '@/components/customers/SearchFilter';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priority, setPriority] = useState<CustomerPriority | undefined>();
  const [categoryId, setCategoryId] = useState<string | undefined>();

  useEffect(() => {
    fetchCustomers();
  }, [searchTerm, priority, categoryId]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (priority) params.append('priority', priority);
      if (categoryId) params.append('categoryId', categoryId);
      
      const response = await fetch(`/api/customers?${params}`);
      const data = await response.json();
      
      if (response.ok) {
        setCustomers(data.customers);
      } else {
        console.error('Failed to fetch customers:', data.error);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (customerId: string) => {
    if (!confirm('Bu müşteriyi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setCustomers(customers.filter(c => c.id !== customerId));
      } else {
        const data = await response.json();
        alert('Müşteri silinemedi: ' + data.error);
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      alert('Müşteri silinirken hata oluştu');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Müşteriler</h1>
        <Link
          href="/customers/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
        >
          Yeni Müşteri Ekle
        </Link>
      </div>

      <div className="mb-6">
        <SearchFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          priority={priority}
          onPriorityChange={setPriority}
          categoryId={categoryId}
          onCategoryChange={setCategoryId}
          showFilters={true}
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <CustomerList
          customers={customers}
          onDelete={handleDelete}
        />
      )}

      {!loading && customers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">
            {searchTerm ? 'Arama kriterlerine uygun müşteri bulunamadı' : 'Henüz müşteri eklenmemiş'}
          </div>
          <Link
            href="/customers/new"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            İlk müşterinizi ekleyin
          </Link>
        </div>
      )}
    </div>
  );
}