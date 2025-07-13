'use client';

import { CustomerForm } from '@/components/customers/CustomerForm';

export default function NewCustomerPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Yeni Müşteri Ekle</h1>
          <p className="text-gray-600">
            Müşteri bilgilerini ve adres detaylarını girin. Adres girişi için 3 farklı yöntem kullanabilirsiniz.
          </p>
        </div>

        <CustomerForm />
      </div>
    </div>
  );
}