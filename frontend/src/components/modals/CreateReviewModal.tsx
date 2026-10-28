'use client';

import React, { useState } from 'react';
import { createReview } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

interface CreateReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  farmerId?: string | number;
  farmerName: string;
  farmerGroup: string;
  onReviewCreated?: () => void;
}

export const CreateReviewModal: React.FC<CreateReviewModalProps> = ({
  isOpen,
  onClose,
  farmerId,
  farmerName,
  farmerGroup,
  onReviewCreated,
}) => {
  const { token } = useAuth();

  const [rating, setRating] = useState<number>(5);
  const [freshnessScore, setFreshnessScore] = useState<number>(5.0);
  const [accuracyScore, setAccuracyScore] = useState<number>(4.8);
  const [onTimeScore, setOnTimeScore] = useState<number>(5.0);
  const [comment, setComment] = useState<string>('');
  const [photos, setPhotos] = useState<FileList | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('orderId', 'HB-2026-LIVE');
      if (farmerId) {
        formData.append('farmerId', farmerId.toString());
      }
      formData.append('rating', rating.toString());
      formData.append('freshnessScore', freshnessScore.toString());
      formData.append('accuracyScore', accuracyScore.toString());
      formData.append('onTimeScore', onTimeScore.toString());
      formData.append('comment', comment);

      if (photos && photos.length > 0) {
        for (let i = 0; i < photos.length; i++) {
          formData.append('photos', photos[i]);
        }
      }

      await createReview(formData, token);
      alert('🎉 Ulasan terverifikasi berhasil dikirim dan tersimpan di sistem!');

      if (onReviewCreated) {
        onReviewCreated();
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengirim ulasan');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="modal-create-review"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[2200] flex items-center justify-center p-4 animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in zoom-in duration-150 max-h-[92vh] overflow-y-auto custom-scroll">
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
            ✍️
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Tulis Ulasan Mutu Hasil Panen
            </h3>
            <p className="text-xs text-slate-500">
              Petani: {farmerName} • {farmerGroup}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Overall Star Rating */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Rating Kepuasan Umum (1 - 5 Bintang)</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-2xl transition cursor-pointer ${
                    star <= rating ? 'text-amber-500' : 'text-slate-200 hover:text-amber-300'
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 font-bold text-slate-700 text-sm">{rating}.0 / 5.0</span>
            </div>
          </div>

          {/* 3 Criteria Breakdown */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Penilaian 3 Kriteria Mutu Produk:
            </h4>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>🌿 Kesegaran Produk (Freshness)</span>
                <span className="font-bold text-emerald-800">{freshnessScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="0.1"
                value={freshnessScore}
                onChange={(e) => setFreshnessScore(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>⚖️ Akurasi Grade Sortir (Grade A/B)</span>
                <span className="font-bold text-emerald-800">{accuracyScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="0.1"
                value={accuracyScore}
                onChange={(e) => setAccuracyScore(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700 mb-1">
                <span>⏱️ Ketepatan Waktu &amp; WhatsApp</span>
                <span className="font-bold text-emerald-800">{onTimeScore} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="0.1"
                value={onTimeScore}
                onChange={(e) => setOnTimeScore(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Testimoni &amp; Pengalaman Transaksi</label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Contoh: Cabai segar sekali baru dipetik pagi hari, ditimbang digital bareng tanpa selisih..."
              className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-emerald-600 bg-white"
            />
          </div>

          {/* Photo Upload to MinIO */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">
              Unggah Foto Bukti Timbangan / Kesegaran Fisik (MinIO S3)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => setPhotos(e.target.files)}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
            />
            <span className="text-[10px] text-slate-400 block mt-1">
              Maksimal 5 foto (JPG, PNG, atau WEBP, maks 5 MB per berkas).
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Mengirim Ulasan...' : 'Kirim Ulasan Terverifikasi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
