'use client';

import React from 'react';
import { VerifiedReview } from '@/types';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmerName: string;
  farmerGroup: string;
  reviews?: VerifiedReview[];
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  farmerName,
  farmerGroup,
  reviews = [],
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="modal-review"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[2000] flex items-center justify-center p-4 animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto animate-in zoom-in duration-150 custom-scroll">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xl">
            ⭐
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900" id="review-modal-title">
              Ulasan Terverifikasi UMKM
            </h3>
            <p className="text-xs text-slate-500" id="review-modal-subtitle">
              Petani: {farmerName} • {farmerGroup}
            </p>
          </div>
        </div>

        {/* Rating Breakdown (3 Kriteria Sesuai Dokumen Spesifikasi) */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-2xl font-black text-slate-900">4.9</span>
              <span className="text-xs text-slate-500 font-semibold">/ 5.0 (42 Transaksi Sukses)</span>
            </div>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full">
              ✓ 100% Pembeli Riil
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <div className="flex justify-between text-slate-600 font-medium mb-1">
                <span>Kesegaran Produk (Freshness Score)</span>
                <span className="font-bold text-slate-800">4.9 / 5</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: '98%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-600 font-medium mb-1">
                <span>Akurasi Grade Sortir (Grade A/B)</span>
                <span className="font-bold text-slate-800">4.8 / 5</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: '96%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-600 font-medium mb-1">
                <span>Ketepatan Waktu &amp; Komunikasi WhatsApp</span>
                <span className="font-bold text-slate-800">5.0 / 5</span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Sample Verified Reviews with Photos from MinIO Storage */}
        <div className="space-y-4 mb-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Ulasan Terbaru dengan Bukti Foto
          </h4>

          {reviews.length > 0 ? (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px]">
                      {rev.buyerInitial}
                    </span>
                    <div>
                      <span className="font-bold text-slate-900 block">{rev.buyerName}</span>
                      <span className="text-[10px] text-slate-400">
                        Order #{rev.orderNumber} • {rev.quantityOrdered}
                      </span>
                    </div>
                  </div>
                  <span className="text-amber-500 font-bold">★★★★★</span>
                </div>
                <p className="text-slate-700 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>

                {/* Mockup Foto Bukti MinIO */}
                <div className="flex gap-2 pt-1">
                  {rev.reviewPhotos.map((photo, idx) => (
                    <div
                      key={idx}
                      className="w-16 h-16 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-xs text-emerald-800 font-bold"
                    >
                      {photo}
                    </div>
                  ))}
                </div>

                {rev.farmerReply && (
                  <div className="mt-2 bg-slate-50 p-2 rounded-lg border-l-2 border-emerald-600 text-[11px] text-slate-600">
                    <span className="font-bold text-slate-800">Tanggapan Petani:</span> &ldquo;
                    {rev.farmerReply}&rdquo;
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px]">
                    WK
                  </span>
                  <div>
                    <span className="font-bold text-slate-900 block">Warung Katering Bu Endang</span>
                    <span className="text-[10px] text-slate-400">Order #HB-2026-081 • 40 kg Cabai Merah</span>
                  </div>
                </div>
                <span className="text-amber-500 font-bold">★★★★★</span>
              </div>
              <p className="text-slate-700 leading-relaxed">
                &ldquo;Cabai segar sekali baru dipetik pagi hari, tidak ada yang busuk atau layu. Ditimbang digital bareng di kebun sangat transparan. Mantap Pak Asep!&rdquo;
              </p>
              <div className="flex gap-2 pt-1">
                <div className="w-16 h-16 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-xs text-emerald-800 font-bold">
                  📸 Bukti 1
                </div>
                <div className="w-16 h-16 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-xs text-emerald-800 font-bold">
                  📸 Timbangan
                </div>
              </div>
              <div className="mt-2 bg-slate-50 p-2 rounded-lg border-l-2 border-emerald-600 text-[11px] text-slate-600">
                <span className="font-bold text-slate-800">Tanggapan Petani:</span> &ldquo;Terima kasih Bu Endang, langganan terus ya untuk kateringnya!&rdquo;
              </div>
            </div>
          )}
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs cursor-pointer"
          >
            Tutup Ulasan
          </button>
        </div>
      </div>
    </div>
  );
};
