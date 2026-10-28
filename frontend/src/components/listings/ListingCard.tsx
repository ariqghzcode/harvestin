'use client';

import React from 'react';
import { Farmer } from '@/types';

interface ListingCardProps {
  farmer: Farmer;
  onOpenDeal: (
    commodity: string,
    farmerName: string,
    price: number,
    unit: string,
    farmerId?: string | number,
    listingId?: string
  ) => void;
  onOpenReview: (farmerName: string, groupName: string, farmerId?: string | number) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  farmer,
  onOpenDeal,
  onOpenReview,
}) => {
  const isSeasonal = farmer.season === 'seasonal';

  return (
    <div
      className={`rounded-xl p-4 transition shadow-xs ${
        isSeasonal
          ? 'bg-white border border-amber-200 bg-amber-50/20 hover:border-amber-400'
          : 'bg-white border border-slate-200 hover:border-emerald-500'
      }`}
      data-season={farmer.season}
      data-category={farmer.category}
      data-distance={farmer.distanceKm}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{farmer.icon}</span>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">{farmer.commodity}</h4>
            <p className="text-xs text-slate-500 font-medium">
              {farmer.name} • {farmer.group}
            </p>
          </div>
        </div>

        {isSeasonal ? (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
            <span>{farmer.badgeText}</span>
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            {farmer.badgeText}
          </span>
        )}
      </div>

      <div
        className={`mt-3 grid grid-cols-2 gap-2 p-2.5 rounded-lg text-xs ${
          isSeasonal
            ? 'bg-white/80 border border-amber-100'
            : 'bg-slate-50 border border-slate-100'
        }`}
      >
        <div>
          <span className="text-slate-500 text-[11px] block">
            {isSeasonal ? 'Perkiraan Harga Panen:' : 'Harga Patokan:'}
          </span>
          <span className="font-extrabold text-slate-900 text-sm">
            Rp {farmer.price.toLocaleString('id-ID')}
            <span className="text-[11px] font-normal text-slate-500">/{farmer.unit}</span>
          </span>
        </div>
        <div>
          <span className="text-slate-500 text-[11px] block">
            {isSeasonal ? 'Proyeksi Kuota Panen:' : 'Kapasitas Tersedia:'}
          </span>
          <span className={`font-bold ${isSeasonal ? 'text-amber-800' : 'text-emerald-800'}`}>
            {farmer.capacity.toLocaleString('id-ID')} {farmer.unit}{' '}
            <span className="text-[10px] text-slate-500">
              {isSeasonal ? '(Pre-Order)' : `(Min. ${farmer.minOrder} ${farmer.unit})`}
            </span>
          </span>
        </div>
      </div>

      <div
        className={`mt-3 flex items-center justify-between text-xs pt-2 border-t ${
          isSeasonal ? 'border-amber-100' : 'border-slate-100'
        }`}
      >
        <div className="flex items-center gap-1.5 text-amber-500 font-bold">
          ★ {farmer.rating.toFixed(1)}{' '}
          <span className="text-slate-400 font-normal">
            ({farmer.reviewCount} Ulasan {isSeasonal ? 'Musiman' : 'UMKM'})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenReview(farmer.name, farmer.group, farmer.id)}
            className={`font-bold px-2 py-1 text-xs cursor-pointer ${
              isSeasonal
                ? 'text-slate-600 hover:text-amber-800'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            Lihat Review
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenDeal(farmer.commodity, farmer.name, farmer.price, farmer.unit, farmer.id, farmer.listingId)
            }
            className={`font-bold px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer text-white ${
              isSeasonal
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            {isSeasonal ? 'Pre-Order Panen →' : 'Tawar Harga →'}
          </button>
        </div>
      </div>
    </div>
  );
};
