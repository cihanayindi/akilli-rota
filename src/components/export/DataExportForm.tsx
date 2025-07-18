'use client';

import { useState } from 'react';
import { format } from 'date-fns';

interface ExportOptions {
  format: 'csv' | 'pdf' | 'excel';
  includeCategories: boolean;
  includePriorities: boolean;
  includeVisitHistory: boolean;
  dateFrom?: string;
  dateTo?: string;
}

export function DataExportForm() {
  const [options, setOptions] = useState<ExportOptions>({
    format: 'csv',
    includeCategories: true,
    includePriorities: true,
    includeVisitHistory: false,
    dateFrom: '',
    dateTo: ''
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);

      // Build query parameters
      const params = new URLSearchParams({
        format: options.format,
        includeCategories: options.includeCategories.toString(),
        includePriorities: options.includePriorities.toString(),
        includeVisitHistory: options.includeVisitHistory.toString()
      });

      if (options.dateFrom) {
        params.append('dateFrom', options.dateFrom);
      }
      if (options.dateTo) {
        params.append('dateTo', options.dateTo);
      }

      const response = await fetch(`/api/export/customers?${params.toString()}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Export failed');
      }

      // Handle file download
      if (options.format === 'csv') {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `musteriler_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }

    } catch (error) {
      console.error('Export error:', error);
      alert('Dışa aktarma sırasında bir hata oluştu: ' + (error as Error).message);
    } finally {
      setIsExporting(false);
    }
  };

  const isFormValid = options.format === 'csv'; // Only CSV is implemented for now

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Veri Dışa Aktarma
      </h3>

      <div className="space-y-6">
        {/* Export Format */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dosya Formatı
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="flex items-center">
              <input
                type="radio"
                name="format"
                value="csv"
                checked={options.format === 'csv'}
                onChange={(e) => setOptions(prev => ({ ...prev, format: e.target.value as ExportOptions['format'] }))}
                className="mr-2"
              />
              <span className="text-sm">CSV</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="format"
                value="excel"
                checked={options.format === 'excel'}
                onChange={(e) => setOptions(prev => ({ ...prev, format: e.target.value as ExportOptions['format'] }))}
                className="mr-2"
                disabled
              />
              <span className="text-sm text-gray-400">Excel (Yakında)</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="format"
                value="pdf"
                checked={options.format === 'pdf'}
                onChange={(e) => setOptions(prev => ({ ...prev, format: e.target.value as ExportOptions['format'] }))}
                className="mr-2"
                disabled
              />
              <span className="text-sm text-gray-400">PDF (Yakında)</span>
            </label>
          </div>
        </div>

        {/* Include Options */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dahil Edilecek Veriler
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={options.includePriorities}
                onChange={(e) => setOptions(prev => ({ ...prev, includePriorities: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm">Öncelik Seviyeleri</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={options.includeCategories}
                onChange={(e) => setOptions(prev => ({ ...prev, includeCategories: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm">Kategoriler</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={options.includeVisitHistory}
                onChange={(e) => setOptions(prev => ({ ...prev, includeVisitHistory: e.target.checked }))}
                className="mr-2"
              />
              <span className="text-sm">Ziyaret Geçmişi</span>
            </label>
          </div>
        </div>

        {/* Date Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tarih Aralığı (İsteğe Bağlı)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Başlangıç</label>
              <input
                type="date"
                value={options.dateFrom}
                onChange={(e) => setOptions(prev => ({ ...prev, dateFrom: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Bitiş</label>
              <input
                type="date"
                value={options.dateTo}
                onChange={(e) => setOptions(prev => ({ ...prev, dateTo: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Export Button */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            onClick={handleExport}
            disabled={!isFormValid || isExporting}
            className={`
              px-6 py-2 text-sm font-medium rounded-md transition-colors
              ${isFormValid && !isExporting
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            {isExporting ? (
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Dışa Aktarılıyor...</span>
              </div>
            ) : (
              'Dışa Aktar'
            )}
          </button>
        </div>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <svg className="w-4 h-4 text-blue-500 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-blue-700">
              <p className="font-medium mb-1">CSV Dışa Aktarma Notları:</p>
              <ul className="text-xs space-y-1">
                <li>• Türkçe karakterler doğru şekilde desteklenir</li>
                <li>• Dosya otomatik olarak indirilecektir</li>
                <li>• Tarih aralığı boş bırakılırsa tüm veriler dışa aktarılır</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}