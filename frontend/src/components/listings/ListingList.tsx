'use client';

import React from 'react';
import { Farmer } from '@/types';
import { BiddingBanner } from './BiddingBanner';
import { ListingCard } from './ListingCard';

interface ListingListProps {
  farmers: Farmer[];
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

export const ListingList: React.FC<ListingListProps> = ({
  farmers,
  onOpenDeal,
  onOpenReview,
}) => {
  return (
    <section className="lg:col-span-5 flex flex-col h-[640px] space-y-4">
      {/* CARD PENJELASAN MEKANISME IN-DRIVE (Zero Fee Gateway) */}
      <BiddingBanner />

      {/* LISTING CARD SCROLLABLE */}
      <div
        className="flex-1 overflow-y-auto space-y-3.5 pr-1 custom-scroll"
        id="listing-container"
      >
        {farmers.length === 0 ? (
          <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-500 text-xs">
            Tidak ada komoditas hasil tani yang cocok dengan filter jarak / kategori saat ini. Silakan perlebar radius atau pilih kategori lain.
          </div>
        ) : (
          farmers.map((farmer) => (
            <ListingCard
              key={farmer.id}
              farmer={farmer}
              onOpenDeal={onOpenDeal}
              onOpenReview={onOpenReview}
            />
          ))
        )}
      </div>
    </section>
  );
};
