'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { TopAppBar } from '@/components/layout/TopAppBar';
import { FilterBar } from '@/components/layout/FilterBar';
import { ListingList } from '@/components/listings/ListingList';
import { DealModal } from '@/components/modals/DealModal';
import { ReviewModal } from '@/components/modals/ReviewModal';
import { Footer } from '@/components/layout/Footer';
import { SeasonType, CategorySlug, Farmer, UmkmLocation } from '@/types';
import { fetchNearbyFarmers, fetchCurrentUmkm } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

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

const defaultUmkmLocation: UmkmLocation = {
  id: 'guest',
  name: 'Guest',
  businessType: 'Mode Tamu',
  district: 'Bandung Kulon',
  address: 'Bandung Kulon, Kota Bandung',
  lat: -6.9175,
  lng: 107.575,
  initials: 'G',
};

export default function HomePage() {
  const { token, user } = useAuth();

  const [radius, setRadius] = useState<number>(20);
  const [activeSeason, setActiveSeason] = useState<SeasonType>('all');
  const [activeCategory, setActiveCategory] = useState<CategorySlug>('all');
  const [umkm, setUmkm] = useState<UmkmLocation>(defaultUmkmLocation);

  // Deal Modal State
  const [isDealOpen, setIsDealOpen] = useState<boolean>(false);
  const [selectedCommodity, setSelectedCommodity] = useState<string>('Cabai Rawit Merah Domba');
  const [selectedFarmerName, setSelectedFarmerName] = useState<string>('Pak Asep Ridwan');
  const [selectedPrice, setSelectedPrice] = useState<number>(35000);
  const [selectedUnit, setSelectedUnit] = useState<string>('kg');
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | number | undefined>(undefined);
  const [selectedListingId, setSelectedListingId] = useState<string | undefined>(undefined);

  // Review Modal State
  const [isReviewOpen, setIsReviewOpen] = useState<boolean>(false);
  const [reviewFarmer, setReviewFarmer] = useState<{
    id?: string | number;
    name: string;
    group: string;
  }>({
    id: undefined,
    name: '',
    group: '',
  });

  const [farmers, setFarmers] = useState<Farmer[]>([]);

  // Fetch current UMKM profile from backend
  useEffect(() => {
    let isMounted = true;
    fetchCurrentUmkm(token).then((data) => {
      if (isMounted && data) {
        setUmkm(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [token, user]);

  // Fetch farmers reactively from API based on real spatial filters
  useEffect(() => {
    let isMounted = true;
    fetchNearbyFarmers(radius, activeSeason, activeCategory, umkm.lat, umkm.lng).then((data) => {
      if (isMounted) {
        setFarmers(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [radius, activeSeason, activeCategory, umkm.lat, umkm.lng]);

  const handleOpenDeal = (
    commodity: string,
    farmerName: string,
    price: number,
    unit: string,
    farmerId?: string | number,
    listingId?: string
  ) => {
    setSelectedCommodity(commodity);
    setSelectedFarmerName(farmerName);
    setSelectedPrice(price);
    setSelectedUnit(unit);
    setSelectedFarmerId(farmerId);
    setSelectedListingId(listingId);
    setIsDealOpen(true);
  };

  const handleOpenReview = (
    farmerName: string,
    groupName: string,
    farmerId?: string | number
  ) => {
    setReviewFarmer({ id: farmerId, name: farmerName, group: groupName });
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
        umkm={umkm}
        onOpenActiveDeal={() => {
          const firstFarmer = farmers[0];
          handleOpenDeal(
            firstFarmer?.commodity || 'Cabai Rawit Merah Domba',
            firstFarmer?.name || 'Pak Asep Ridwan',
            firstFarmer?.price || 35000,
            firstFarmer?.unit || 'kg',
            firstFarmer?.id,
            firstFarmer?.listingId
          );
        }}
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
            farmers={farmers}
            umkm={umkm}
            radiusKm={radius}
            onOpenDeal={handleOpenDeal}
          />

          {/* SISI KANAN: LISTING KOMODITAS & SISTEM TAWAR-MENAWAR (5 Kolom Desktop) */}
          <ListingList
            farmers={farmers}
            onOpenDeal={handleOpenDeal}
            onOpenReview={handleOpenReview}
          />
        </div>
      </main>

      {/* 4. MODAL: SISTEM TAWAR-MENAWAR DUA ARAH (inDrive Style) */}
      <DealModal
        isOpen={isDealOpen}
        onClose={() => setIsDealOpen(false)}
        farmerId={selectedFarmerId}
        harvestListingId={selectedListingId}
        commodity={selectedCommodity}
        farmer={selectedFarmerName}
        basePrice={selectedPrice}
        unit={selectedUnit}
      />

      {/* 5. MODAL: REVIEW & VERIFIKASI MULTI-KRITERIA DENGAN BUKTI FOTO */}
      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        farmerId={reviewFarmer.id}
        farmerName={reviewFarmer.name}
        farmerGroup={reviewFarmer.group}
      />

      {/* 6. FOOTER */}
      <Footer />
    </div>
  );
}
