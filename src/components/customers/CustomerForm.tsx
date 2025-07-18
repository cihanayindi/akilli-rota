'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CustomerSchema, CustomerInput } from '@/lib/validations/customer';
import { AddressInput } from './AddressInput';
import { Coordinates, CustomerPriority } from '@/lib/types';
import { PrioritySelector } from '@/components/ui/PriorityBadge';
import { CategorySelector } from '@/components/ui/CategorySelector';

interface CustomerFormProps {
  customer?: any;
  isEdit?: boolean;
}

interface FormData {
  companyName: string;
  contactPerson: string;
  phone: string;
  notes: string;
  priority: CustomerPriority;
  categoryId: string;
}

export function CustomerForm({ customer, isEdit = false }: CustomerFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [addressData, setAddressData] = useState<{
    text: string;
    coordinates: Coordinates;
    method: 'manual' | 'map' | 'location' | 'link';
  } | null>(customer?.address || null);
  const [priority, setPriority] = useState<CustomerPriority>(customer?.priority || 'NORMAL');
  const [categoryId, setCategoryId] = useState<string | undefined>(customer?.categoryId || undefined);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormData>({
    resolver: zodResolver(CustomerSchema.omit({ address: true, priority: true, categoryId: true })),
    defaultValues: {
      companyName: customer?.companyName || '',
      contactPerson: customer?.contactPerson || '',
      phone: customer?.phone || '',
      notes: customer?.notes || '',
      priority: customer?.priority || 'NORMAL',
      categoryId: customer?.categoryId || ''
    }
  });

  const onSubmit = async (data: FormData) => {
    if (!addressData) {
      alert('Lütfen adres bilgisini girin');
      return;
    }

    setLoading(true);

    try {
      const customerData: CustomerInput = {
        ...data,
        address: addressData,
        priority,
        categoryId
      };

      const url = isEdit ? `/api/customers/${customer.id}` : '/api/customers';
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customerData),
      });

      const result = await response.json();

      if (response.ok) {
        router.push('/customers');
        router.refresh();
      } else {
        alert('Hata: ' + (result.error || 'Bilinmeyen hata'));
      }
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Müşteri kaydedilirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
              Şirket Adı *
            </label>
            <input
              {...register('companyName')}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Örn: ABC Mobilya Ltd. Şti."
            />
            {errors.companyName && (
              <p className="mt-1 text-sm text-red-600">{errors.companyName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="contactPerson" className="block text-sm font-medium text-gray-700 mb-2">
              İletişim Kişisi
            </label>
            <input
              {...register('contactPerson')}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Örn: Ahmet Yılmaz"
            />
            {errors.contactPerson && (
              <p className="mt-1 text-sm text-red-600">{errors.contactPerson.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              Telefon
            </label>
            <input
              {...register('phone')}
              type="tel"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Örn: 0312 555 12 34"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Notlar
            </label>
            <input
              {...register('notes')}
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Örn: 2. kat, mavi kapı"
            />
            {errors.notes && (
              <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
            )}
          </div>
        </div>

        {/* Priority and Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Öncelik Seviyesi
            </label>
            <PrioritySelector
              value={priority}
              onChange={setPriority}
              type="customer"
              size="md"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori
            </label>
            <CategorySelector
              value={categoryId}
              onChange={setCategoryId}
              placeholder="Kategori seçin (isteğe bağlı)"
              size="md"
              allowClear={true}
            />
          </div>
        </div>

        {/* Address Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Adres Bilgileri *
          </label>
          <AddressInput
            initialAddress={addressData}
            onAddressChange={setAddressData}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={loading || !addressData}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-md font-medium transition-colors"
          >
            {loading ? 'Kaydediliyor...' : (isEdit ? 'Güncelle' : 'Kaydet')}
          </button>
        </div>
      </form>
    </div>
  );
}