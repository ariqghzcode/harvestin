'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { FilterBar } from '@/components/layout/FilterBar';
import { ListingList } from '@/components/listings/ListingList';
import { DealModal } from '@/components/modals/DealModal';
import { ReviewModal } from '@/components/modals/ReviewModal';
import { Footer } from '@/components/layout/Footer';
import { initialUmkm, initialFarmers, initialReviews } from '@/data/mockData';
import { SeasonType, CategorySlug, Farmer } from '@/types';
import { fetchNearbyFarmers } from '@/services/api';

// Dynamic import of LeafletMap to avoid SSR 'window is not defined'
const LeafletMap = dynamic(
  () => import('@/components/map/LeafletMap').then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <section className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm relative overflow-hidden flex flex-col h-[640px] items-center justify-center text-slate-400 text-xs">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Memuat Peta Geospasial Leaflet...</span>
        </div>
      </section>
    ),
  }
);

export default function HomePage() {
  const [radius, setRadius] = useState<number>(20);
  const [activeSeason, setActiveSeason] = useState<SeasonType>('all');
  const [activeCategory, setActiveCategory] = useState<CategorySlug>('all');

  // Deal Modal State
  const [isDealOpen, setIsDealOpen] = useState<boolean>(false);
  const [selectedCommodity, setSelectedCommodity] = useState<string>('Cabai Rawit Merah Domba');
  const [selectedFarmerName, setSelectedFarmerName] = useState<string>('Pak Asep Ridwan');
  const [selectedPrice, setSelectedPrice] = useState<number>(35000);
  const [selectedUnit, setSelectedUnit] = useState<string>('kg');

  // Review Modal State
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const [reviewFarmer, setReviewFarmer] = useState<{ name: string; group: string }>({
    name: 'Pak Asep Ridwan',
    group: 'Kelompok Tani Cibodas Mandiri',
  });

  const [farmers, setFarmers] = useState<Farmer[]>(initialFarmers);

  // Fetch farmers reactively from API or client fallback
  useEffect(() => {
    let isMounted = true;
    fetchNearbyFarmers(radius, activeSeason, activeCategory).then((data) => {
      if (isMounted) {
        setFarmers(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [radius, activeSeason, activeCategory]);

  const filteredFarmers = farmers;

  const handleOpenDeal = (
    commodity: string,
    farmerName: string,
    price: number,
    unit: string
  ) => {
    setSelectedCommodity(commodity);
    setSelectedFarmerName(farmerName);
    setSelectedPrice(price);
    setSelectedUnit(unit);
    setIsDealOpen(true);
  };

  const handleOpenReview = (farmerName: string, groupName: string) => {
    setReviewFarmer({ name: farmerName, group: groupName });
    setIsReviewOpen(true);
  };

  const handleResetFilters = () => {
    setRadius(20);
    setActiveSeason('all');
    setActiveCategory('all');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9ff] text-slate-800 antialiased">
      {/* 1. TOP APP BAR */}
      <TopAppBar
        onOpenActiveDeal={() =>
          handleOpenDeal('Cabai Rawit Merah Domba', 'Pak Asep Ridwan', 35000, 'kg')
        }
      />

      {/* 2. SUBHEADER FILTER & CONTROL BAR */}
      <FilterBar
        radius={radius}
        onRadiusChange={setRadius}
        activeSeason={activeSeason}
        onSeasonChange={setActiveSeason}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onReset={handleResetFilters}
      />

      {/* 3. MAIN SPLIT WORKSPACE: PETA & DAFTAR LISTING (12-Column Desktop Grid) */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* SISI KIRI: PETA GEOSPASIAL PROXIMITY (7 Kolom Desktop) */}
          <LeafletMap
            farmers={filteredFarmers}
            umkm={initialUmkm}
            radiusKm={radius}
            onOpenDeal={handleOpenDeal}
          />

          {/* SISI KANAN: LISTING KOMODITAS & SISTEM TAWAR-MENAWAR (5 Kolom Desktop) */}
          <ListingList
            farmers={filteredFarmers}
            onOpenDeal={handleOpenDeal}
            onOpenReview={handleOpenReview}
          />
        </div>
      </main>

      {/* 4. MODAL: SISTEM TAWAR-MENAWAR DUA ARAH (inDrive Style) */}
      <DealModal
        isOpen={isDealOpen}
        onClose={() => setIsDealOpen(false)}
        commodity={selectedCommodity}
        farmer={selectedFarmerName}
        basePrice={selectedPrice}
        unit={selectedUnit}
      />

      {/* 5. MODAL: REVIEW & VERIFIKASI MULTI-KRITERIA DENGAN BUKTI FOTO */}
      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        farmerName={reviewFarmer.name}
        farmerGroup={reviewFarmer.group}
        reviews={initialReviews}
      />

      {/* 6. FOOTER */}
      <Footer />
    </div>
  );
}
