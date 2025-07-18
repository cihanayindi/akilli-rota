'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { ImportJobWithDetails } from '@/lib/types';
import { ImportStatusBadge } from '@/components/ui/ImportStatusBadge';

export function ImportHistory() {
  const [importJobs, setImportJobs] = useState<ImportJobWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchImportHistory();
  }, []);

  const fetchImportHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/import/history');
      
      if (!response.ok) {
        throw new Error('Failed to fetch import history');
      }
      
      const result = await response.json();
      setImportJobs(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (startedAt: string | null, completedAt: string | null) => {
    if (!startedAt || !completedAt) return '-';
    
    const start = new Date(startedAt);
    const end = new Date(completedAt);
    const diffMs = end.getTime() - start.getTime();
    const diffSeconds = Math.round(diffMs / 1000);
    
    if (diffSeconds < 60) return `${diffSeconds}s`;
    const diffMinutes = Math.round(diffSeconds / 60);
    return `${diffMinutes}dk`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-center text-red-600">
          <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>{error}</p>
          <button
            onClick={fetchImportHistory}
            className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            İçe Aktarma Geçmişi
          </h3>
          <button
            onClick={fetchImportHistory}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {importJobs.length === 0 ? (
        <div className="p-6 text-center text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p>Henüz içe aktarma işlemi yapılmamış.</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {importJobs.map((job) => (
            <div key={job.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-sm font-medium text-gray-900">
                      {job.fileName}
                    </h4>
                    <ImportStatusBadge status={job.status} size="sm" />
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Dosya Boyutu:</span>
                      <br />
                      {formatFileSize(job.fileSize)}
                    </div>
                    
                    {job.totalRows && (
                      <div>
                        <span className="font-medium">Toplam Satır:</span>
                        <br />
                        {job.totalRows}
                      </div>
                    )}
                    
                    {job.successRows !== null && (
                      <div>
                        <span className="font-medium">Başarılı:</span>
                        <br />
                        <span className="text-green-600">{job.successRows}</span>
                        {job.errorRows && job.errorRows > 0 && (
                          <span className="text-red-600"> / {job.errorRows} hata</span>
                        )}
                      </div>
                    )}
                    
                    <div>
                      <span className="font-medium">Süre:</span>
                      <br />
                      {formatDuration(job.startedAt, job.completedAt)}
                    </div>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500">
                    {format(new Date(job.createdAt), 'dd MMMM yyyy HH:mm', { locale: tr })}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  {job.status === 'FAILED' && job.errorDetails && (
                    <button
                      onClick={() => {
                        const details = typeof job.errorDetails === 'string' 
                          ? job.errorDetails 
                          : JSON.stringify(job.errorDetails, null, 2);
                        alert(`Hata detayları:\n\n${details}`);
                      }}
                      className="text-xs text-red-600 hover:text-red-800 underline"
                    >
                      Hata Detayları
                    </button>
                  )}
                  
                  {job.status === 'COMPLETED' && job.successRows && job.successRows > 0 && (
                    <button
                      onClick={() => window.location.href = '/customers'}
                      className="text-xs text-blue-600 hover:text-blue-800 underline"
                    >
                      Müşterileri Görüntüle
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}