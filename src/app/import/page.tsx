'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BulkImportForm } from '@/components/import/BulkImportForm';
import { ImportResults } from '@/components/import/ImportResults';
import { ImportHistory } from '@/components/import/ImportHistory';
import { DataExportForm } from '@/components/export/DataExportForm';
import { AuditLogViewer } from '@/components/audit/AuditLogViewer';
import { BulkImportResult } from '@/lib/types';

export default function ImportPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);

  const handleImportComplete = (result: BulkImportResult) => {
    setImportResult(result);
    setIsLoading(false);
  };

  const handleCloseResults = () => {
    setImportResult(null);
    // Refresh the import history component
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Veri İçe/Dışa Aktarma
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Müşteri verilerini toplu olarak içe aktarın veya mevcut verileri dışa aktarın
              </p>
            </div>
            
            <nav className="flex space-x-4">
              <Link
                href="/customers"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Müşteriler
              </Link>
              <Link
                href="/audit"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Sistem Aktiviteleri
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

        {/* Main Content */}
        <div className="space-y-8">
          {/* Import Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <BulkImportForm
                onImportComplete={handleImportComplete}
                isLoading={isLoading}
              />
            </div>
            
            <div>
              {importResult ? (
                <ImportResults
                  result={importResult}
                  onClose={handleCloseResults}
                />
              ) : (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    İçe Aktarma İpuçları
                  </h3>
                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>CSV dosyanızın ilk satırında kolon başlıklarının olduğundan emin olun</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Şirket adı ve adres alanları zorunludur</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Kategoriler otomatik olarak oluşturulur</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Türkçe kolon başlıkları desteklenir</span>
                    </div>
                    <div className="flex items-start space-x-2">
                      <svg className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Maksimum dosya boyutu 5MB&#39;dir</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium text-gray-900">
                        Örnek CSV Format
                      </h4>
                      <a
                        href="/sample_customers.csv"
                        download="ornek_musteriler.csv"
                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                      >
                        Örnek dosyayı indir
                      </a>
                    </div>
                    <div className="text-xs text-gray-600 font-mono">
                      company_name,contact_person,phone,address,priority,category<br/>
                      &quot;ABC Mobilya&quot;,&quot;Ahmet Yılmaz&quot;,&quot;0555 123 4567&quot;,&quot;Ankara Siteler&quot;,&quot;high&quot;,&quot;Büyük Müşteri&quot;
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Export Section */}
          <DataExportForm />

          {/* Import History and Recent Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ImportHistory />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Son Sistem Aktiviteleri
              </h3>
              <AuditLogViewer limit={10} showFilters={false} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}