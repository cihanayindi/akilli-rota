'use client';

import Link from 'next/link';
import { CustomerListItem } from '@/lib/types';
import { formatPhone } from '@/lib/utils';
import { PriorityBadge, PriorityIcon } from '@/components/ui/PriorityBadge';
import { CategoryBadge } from '@/components/ui/CategorySelector';

interface CustomerCardProps {
  customer: CustomerListItem;
  onDelete: (customerId: string) => void;
}

export function CustomerCard({ customer, onDelete }: CustomerCardProps) {
  const address = customer.address as { text: string; method: string };
  
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {customer.companyName}
            </h3>
            <PriorityIcon priority={customer.priority} />
          </div>
          {customer.contactPerson && (
            <p className="text-gray-600 text-sm">
              İletişim: {customer.contactPerson}
            </p>
          )}
        </div>
        <div className="flex space-x-2">
          <Link
            href={`/customers/${customer.id}/edit`}
            className="text-blue-600 hover:text-blue-700 p-1"
            title="Düzenle"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Link>
          <button
            onClick={() => onDelete(customer.id)}
            className="text-red-600 hover:text-red-700 p-1"
            title="Sil"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        {customer.phone && (
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            {formatPhone(customer.phone)}
          </div>
        )}
        
        <div className="flex items-start">
          <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="line-clamp-2">{address?.text || 'Adres bilgisi yok'}</span>
        </div>

        {customer.notes && (
          <div className="flex items-start">
            <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="line-clamp-2">{customer.notes}</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center space-x-2">
            <PriorityBadge priority={customer.priority} size="sm" />
            {customer.category && (
              <CategoryBadge 
                category={customer.category} 
                size="sm" 
                showCount={false}
              />
            )}
          </div>
          {customer._count?.visitHistory !== undefined && (
            <span className="text-xs text-gray-500">
              {customer._count.visitHistory} ziyaret
            </span>
          )}
        </div>
        <div className="flex justify-between items-center text-xs text-gray-500">
          <span>Kayıt: {new Date(customer.createdAt).toLocaleDateString('tr-TR')}</span>
          <span className="capitalize bg-gray-100 px-2 py-1 rounded">
            {address?.method || 'manuel'}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <Link
          href={`/customers/${customer.id}`}
          className="block w-full text-center bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 px-4 rounded-md transition-colors text-sm font-medium"
        >
          Detayları Görüntüle
        </Link>
      </div>
    </div>
  );
}