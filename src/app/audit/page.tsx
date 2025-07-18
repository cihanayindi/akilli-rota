'use client';

import Link from 'next/link';
import { AuditLogViewer } from '@/components/audit/AuditLogViewer';

export default function AuditPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Sistem Aktiviteleri
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Sistemde gerçekleştirilen tüm işlemlerin detaylı kayıtları
              </p>
            </div>
            
            <nav className="flex space-x-4">
              <Link
                href="/import"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                İçe/Dışa Aktar
              </Link>
              <Link
                href="/customers"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Müşteriler
              </Link>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Dashboard
              </Link>
            </nav>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Güvenlik</h3>
                <p className="text-sm text-gray-600">Tüm işlemler kaydedilir ve izlenir</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Uyumluluk</h3>
                <p className="text-sm text-gray-600">GDPR ve veri koruma standartları</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Performans</h3>
                <p className="text-sm text-gray-600">Sistem kullanımı ve trend analizi</p>
              </div>
            </div>
          </div>
        </div>

        {/* Audit Log Viewer */}
        <AuditLogViewer />

        {/* Additional Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex">
            <svg className="w-5 h-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-blue-700">
              <h4 className="font-medium mb-2">Audit Trail Hakkında</h4>
              <ul className="space-y-1 text-xs">
                <li>• Sistemde gerçekleştirilen tüm CRUD (Create, Read, Update, Delete) işlemleri otomatik olarak kaydedilir</li>
                <li>• Her işlem için kullanıcı bilgisi, zaman damgası, IP adresi ve değişiklik detayları saklanır</li>
                <li>• Veriler şifrelenmiş olarak saklanır ve sadece yetkili kullanıcılar tarafından görüntülenebilir</li>
                <li>• Log kayıtları GDPR uyumlu olarak yönetilir ve gerekli süre boyunca saklanır</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}