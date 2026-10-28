'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UmkmLocation } from '@/types';

interface TopAppBarProps {
  onOpenActiveDeal: () => void;
  onUpdateLocation?: () => void;
  umkm?: UmkmLocation;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  onOpenActiveDeal,
  onUpdateLocation,
  umkm,
}) => {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  const isUserLoggedIn = Boolean(isAuthenticated && user);

  const displayName = isUserLoggedIn
    ? user!.name
    : 'Guest';

  const displaySubtitle = isUserLoggedIn
    ? user!.role === 'farmer'
      ? 'Petani Pemasok'
      : user!.role === 'admin'
      ? 'Administrator'
      : 'UMKM Kuliner'
    : 'Mode Tamu';

  const displayDistrict = isUserLoggedIn
    ? user?.umkmProfile?.district || umkm?.district || 'Bandung Kulon'
    : umkm?.district || 'Bandung Kulon';

  const handleLocationClick = () => {
    if (onUpdateLocation) {
      onUpdateLocation();
    } else {
      alert(
        isUserLoggedIn
          ? `Titik usaha aktif: ${displayName} (${displayDistrict})`
          : `Titik acuan pencarian: Guest (${displayDistrict})`
      );
    }
  };

  const initials = isUserLoggedIn
    ? displayName
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'G';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-[1000] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Mode */}
        <div className="flex items-center space-x-6">
          <a
            href="#"
            className="flex items-center space-x-2.5 text-emerald-800 font-extrabold text-2xl tracking-tight"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-700 text-white shadow-sm text-lg">
              🌾
            </span>
            <span>
              Harvest<span className="text-emerald-600">In</span>
            </span>
          </a>
          <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            📍 B2B First Supplier
          </span>
        </div>

        {/* Quick Search & Location Indicator */}
        <div className="hidden lg:flex items-center bg-slate-50 border border-slate-200 rounded-full px-3.5 py-1.5 text-xs text-slate-600 space-x-2">
          <span className="text-emerald-700 font-bold">
            {isUserLoggedIn ? 'Titik Usaha:' : 'Titik Acuan:'}
          </span>
          <span className="font-medium text-slate-800" id="current-location-text">
            {isUserLoggedIn ? `${displayName} (${displayDistrict})` : `Guest (${displayDistrict})`}
          </span>
          <button
            onClick={handleLocationClick}
            type="button"
            className="text-emerald-700 hover:text-emerald-800 font-semibold underline cursor-pointer"
          >
            Ubah
          </button>
        </div>

        {/* User Profile / Auth Actions */}
        <div className="flex items-center space-x-3">
          {/* Active Deal Notification Bell */}
          <button
            onClick={onOpenActiveDeal}
            type="button"
            className="relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition cursor-pointer"
            title="Tawaran Aktif"
            id="active-bid-button"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping"></span>
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
          </button>

          {/* User Profile Badge or Login Button */}
          {isUserLoggedIn && user ? (
            <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm border border-emerald-300">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{displayName}</p>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-sm font-bold uppercase ${
                    user.role === 'farmer' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {user.role}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{displaySubtitle}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="text-xs text-rose-600 hover:text-rose-800 font-bold px-2 py-1 rounded-md hover:bg-rose-50 transition cursor-pointer"
                title="Keluar akun"
              >
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2.5 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-sm border border-slate-300 shadow-2xs">
                G
              </div>
              <div className="hidden sm:block text-left mr-1">
                <p className="text-xs font-bold text-slate-800 leading-tight">Guest</p>
                <p className="text-[11px] text-slate-400">Mode Tamu</p>
              </div>
              <button
                type="button"
                onClick={() => router.push('/login')}
                className="text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-xl shadow-xs transition cursor-pointer"
              >
                Masuk / Daftar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

