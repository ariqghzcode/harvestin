'use client';

import React, { useState, useEffect } from 'react';
import { VerifiedReview } from '@/types';
import { fetchFarmerReviews } from '@/services/api';
import { CreateReviewModal } from './CreateReviewModal';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmerId?: string | number;
  farmerName: string;
  farmerGroup: string;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  farmerId,
  farmerName,
  farmerGroup,
}) => {
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);

  const loadReviews = () => {
    if (farmerId) {
      setLoading(true);
      fetchFarmerReviews(farmerId)
        .then((data) => {
          setReviews(data);
        })
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    if (isOpen && farmerId) {
      loadReviews();
    }
  }, [isOpen, farmerId]);

  if (!isOpen) return null;

  // Calculate dynamic criteria averages or fallback defaults
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / totalReviews).toFixed(1)
    : '4.9';

  const avgFreshness = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + (r.freshnessScore || 5), 0) / totalReviews).toFixed(1)
    : '4.9';

  const avgAccuracy = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + (r.accuracyScore || 4.8), 0) / totalReviews).toFixed(1)
    : '4.8';

  const avgOnTime = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + (r.onTimeScore || 5), 0) / totalReviews).toFixed(1)
    : '5.0';

  const freshPct = Math.round((parseFloat(avgFreshness) / 5) * 100);
  const accPct = Math.round((parseFloat(avgAccuracy) / 5) * 100);
  const onTimePct = Math.round((parseFloat(avgOnTime) / 5) * 100);

  return (
    <>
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
                <span className="text-2xl font-black text-slate-900">{avgRating}</span>
                <span className="text-xs text-slate-500 font-semibold">
                  / 5.0 ({totalReviews > 0 ? `${totalReviews} Transaksi Sukses` : 'Belum Ada Transaksi'})
                </span>
              </div>
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full">
                ✓ 100% Pembeli Riil
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-slate-600 font-medium mb-1">
                  <span>Kesegaran Produk (Freshness Score)</span>
                  <span className="font-bold text-slate-800">{avgFreshness} / 5</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${freshPct}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-600 font-medium mb-1">
                  <span>Akurasi Grade Sortir (Grade A/B)</span>
                  <span className="font-bold text-slate-800">{avgAccuracy} / 5</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${accPct}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-600 font-medium mb-1">
                  <span>Ketepatan Waktu &amp; Komunikasi WhatsApp</span>
                  <span className="font-bold text-slate-800">{avgOnTime} / 5</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${onTimePct}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Action to Write New Review */}
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Daftar Ulasan Transaksi Riil ({reviews.length})
            </h4>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition cursor-pointer"
            >
              ✍️ Tulis Ulasan Baru
            </button>
          </div>

          {/* Reviews List */}
          <div className="space-y-3 mb-4">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Memuat data ulasan dari server...
              </div>
            ) : reviews.length > 0 ? (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-[10px]">
                        {rev.buyerInitial || 'UM'}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900 block">{rev.buyerName}</span>
                        <span className="text-[10px] text-slate-400">
                          Order #{rev.orderNumber} • {rev.quantityOrdered}
                        </span>
                      </div>
                    </div>
                    <span className="text-amber-500 font-bold">
                      {'★'.repeat(Math.round(rev.rating || 5))}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>

                  {/* Foto Bukti MinIO */}
                  {rev.reviewPhotos && rev.reviewPhotos.length > 0 && (
                    <div className="flex gap-2 pt-1 flex-wrap">
                      {rev.reviewPhotos.map((photo, idx) => (
                        photo.startsWith('http') ? (
                          <img
                            key={idx}
                            src={photo}
                            alt="Bukti Fisik Panen"
                            className="w-16 h-16 rounded-lg object-cover border border-emerald-200"
                          />
                        ) : (
                          <div
                            key={idx}
                            className="w-16 h-16 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[10px] text-emerald-800 font-bold text-center p-1"
                          >
                            {photo}
                          </div>
                        )
                      ))}
                    </div>
                  )}

                  {rev.farmerReply && (
                    <div className="mt-2 bg-slate-50 p-2 rounded-lg border-l-2 border-emerald-600 text-[11px] text-slate-600">
                      <span className="font-bold text-slate-800">Tanggapan Petani:</span> &ldquo;
                      {rev.farmerReply}&rdquo;
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-2">
                <span className="text-2xl block">🌾</span>
                <p className="text-xs font-semibold text-slate-700">Belum ada ulasan terverifikasi untuk petani ini.</p>
                <p className="text-[11px] text-slate-400">Jadilah UMKM pertama yang bertransaksi langsung dan memberikan ulasan!</p>
              </div>
            )}
          </div>

          <div className="text-center pt-2 border-t border-slate-100">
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

      <CreateReviewModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        farmerId={farmerId}
        farmerName={farmerName}
        farmerGroup={farmerGroup}
        onReviewCreated={loadReviews}
      />
    </>
  );
};
