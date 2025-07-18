'use client';

import { BulkImportResult } from '@/lib/types';

interface ImportResultsProps {
  result: BulkImportResult;
  onClose: () => void;
}

export function ImportResults({ result, onClose }: ImportResultsProps) {
  const successRate = result.totalRows > 0 ? (result.successRows / result.totalRows) * 100 : 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          İçe Aktarma Sonuçları
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{result.totalRows}</div>
          <div className="text-sm text-gray-600">Toplam Satır</div>
        </div>
        
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{result.successRows}</div>
          <div className="text-sm text-green-600">Başarılı</div>
        </div>
        
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{result.errorRows}</div>
          <div className="text-sm text-red-600">Hatalı</div>
        </div>
        
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{successRate.toFixed(1)}%</div>
          <div className="text-sm text-blue-600">Başarı Oranı</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>İlerleme</span>
          <span>{result.successRows} / {result.totalRows}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${successRate}%` }}
          />
        </div>
      </div>

      {/* Status Message */}
      <div className={`
        p-4 rounded-lg mb-6
        ${result.success 
          ? 'bg-green-50 border border-green-200' 
          : 'bg-red-50 border border-red-200'
        }
      `}>
        <div className="flex items-center">
          {result.success ? (
            <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          <span className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
            {result.success 
              ? 'İçe aktarma başarıyla tamamlandı!'
              : 'İçe aktarma kısmen başarısız oldu.'
            }
          </span>
        </div>
        <p className={`mt-1 text-sm ${result.success ? 'text-green-700' : 'text-red-700'}`}>
          {result.successRows > 0 && `${result.successRows} müşteri başarıyla eklendi.`}
          {result.errorRows > 0 && ` ${result.errorRows} satırda hata oluştu.`}
        </p>
      </div>

      {/* Error Details */}
      {result.errors.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Hata Detayları</h4>
          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Satır
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Alan
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Hata Mesajı
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {result.errors.map((error, index) => (
                  <tr key={index}>
                    <td className="px-4 py-2 text-sm text-gray-900">
                      {error.row}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-500">
                      {error.field}
                    </td>
                    <td className="px-4 py-2 text-sm text-red-600">
                      {error.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Kapat
        </button>
        {result.successRows > 0 && (
          <button
            onClick={() => window.location.href = '/customers'}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
          >
            Müşterileri Görüntüle
          </button>
        )}
      </div>
    </div>
  );
}