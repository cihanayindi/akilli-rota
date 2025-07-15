'use client';

import { useState } from 'react';
import { StopStatus } from '@/lib/types';

interface StopActionsProps {
  stop: {
    id: string;
    status: StopStatus;
    paymentCollected?: number | null;
    notes?: string | null;
    customer: {
      companyName: string;
    };
  };
  onUpdate: (stopId: string, updates: { status?: StopStatus; paymentCollected?: number; notes?: string }) => void;
  updating: boolean;
}

export function StopActions({ stop, onUpdate, updating }: StopActionsProps) {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>(stop.notes || '');

  // Safe payment formatting function
  const formatPayment = (payment?: number | null) => {
    if (!payment || payment === 0) return '0.00';
    const paymentNumber = typeof payment === 'string' ? parseFloat(payment as string) : payment;
    return isNaN(paymentNumber) ? '0.00' : paymentNumber.toFixed(2);
  };

  const handleCompleteStop = () => {
    if (showPaymentForm) {
      // Submit with payment
      const amount = paymentAmount.trim() ? parseFloat(paymentAmount) : 0;
      if (paymentAmount.trim() && (isNaN(amount) || amount < 0)) {
        alert('Lütfen geçerli bir tahsilat tutarı girin');
        return;
      }
      
      onUpdate(stop.id, {
        status: 'COMPLETED',
        paymentCollected: amount,
        notes: notes.trim() || undefined
      });
      
      setShowPaymentForm(false);
      setPaymentAmount('');
      setNotes('');
    } else {
      // Show payment form first
      setShowPaymentForm(true);
    }
  };

  const handleSkipStop = () => {
    if (confirm(`${stop.customer.companyName} duragını atlamak istediğinizden emin misiniz?`)) {
      onUpdate(stop.id, { 
        status: 'SKIPPED',
        notes: notes.trim() || undefined 
      });
    }
  };

  const handleMarkPending = () => {
    onUpdate(stop.id, { status: 'PENDING' });
  };

  if (stop.status === 'COMPLETED') {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-green-800 mb-2">Durak Tamamlandı!</h3>
          {stop.paymentCollected && Number(stop.paymentCollected) > 0 && (
            <div className="text-green-600 font-medium mb-2">
              Tahsilat: ₺{formatPayment(stop.paymentCollected)}
            </div>
          )}
          <button
            onClick={handleMarkPending}
            disabled={updating}
            className="text-sm text-blue-600 hover:text-blue-700 disabled:text-blue-300"
          >
            Durağı Beklemede İşaretle
          </button>
        </div>
      </div>
    );
  }

  if (stop.status === 'SKIPPED') {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Durak Atlandı</h3>
          <button
            onClick={handleMarkPending}
            disabled={updating}
            className="text-sm text-blue-600 hover:text-blue-700 disabled:text-blue-300"
          >
            Durağı Beklemede İşaretle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Durak İşlemleri</h3>
      
      {showPaymentForm ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tahsilat Tutarı (₺)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="text-xs text-gray-500 mt-1">
              Tahsilat yoksa boş bırakabilirsiniz
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notlar (İsteğe Bağlı)
            </label>
            <textarea
              rows={3}
              placeholder="Durak ile ilgili notlarınızı buraya yazabilirsiniz..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="flex space-x-3">
            <button
              onClick={handleCompleteStop}
              disabled={updating}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-2 px-4 rounded-md font-medium transition-colors"
            >
              {updating ? 'Tamamlanıyor...' : 'Durağı Tamamla'}
            </button>
            <button
              onClick={() => setShowPaymentForm(false)}
              disabled={updating}
              className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 rounded-md font-medium transition-colors"
            >
              İptal
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <button
            onClick={handleCompleteStop}
            disabled={updating}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-3 px-4 rounded-md font-medium transition-colors flex items-center justify-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {updating ? 'İşleniyor...' : 'Durağı Tamamla'}
          </button>

          <button
            onClick={handleSkipStop}
            disabled={updating}
            className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-yellow-300 text-white py-2 px-4 rounded-md font-medium transition-colors flex items-center justify-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {updating ? 'İşleniyor...' : 'Durağı Atla'}
          </button>

          <div className="pt-3 border-t border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notlar (İsteğe Bağlı)
              </label>
              <textarea
                rows={2}
                placeholder="Durak ile ilgili notlarınızı buraya yazabilirsiniz..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}