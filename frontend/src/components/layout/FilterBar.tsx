'use client';

import React from 'react';
import { SeasonType, CategorySlug } from '@/types';

interface FilterBarProps {
  radius: number;
  onRadiusChange: (val: number) => void;
  activeSeason: SeasonType;
  onSeasonChange: (val: SeasonType) => void;
  activeCategory: CategorySlug;
  onCategoryChange: (val: CategorySlug) => void;
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  radius,
  onRadiusChange,
  activeSeason,
  onSeasonChange,
  activeCategory,
  onCategoryChange,
  onReset,
}) => {
  return (
    <div className="bg-white border-b border-slate-200 py-3 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Radius Filter Slider & Quick Chips */}
          <div className="flex items-center space-x-3 w-full md:w-auto">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
              <svg className="w-4 h-4 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Radius Jarak:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="range"
                id="radius-slider"
                min="5"
                max="50"
                step="5"
                value={radius}
                className="w-28 sm:w-36 accent-emerald-700 cursor-pointer"
                onChange={(e) => onRadiusChange(parseInt(e.target.value, 10))}
              />
              <span
                id="radius-val"
                className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200"
              >
                &lt; {radius} km
              </span>
            </div>
          </div>

          {/* Seasonality Tabs (Reguler vs Musiman) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              id="tab-all"
              type="button"
              onClick={() => onSeasonChange('all')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeSeason === 'all'
                  ? 'bg-white text-emerald-800 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Panen
            </button>
            <button
              id="tab-regular"
              type="button"
              onClick={() => onSeasonChange('regular')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeSeason === 'regular'
                  ? 'bg-white text-emerald-800 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Panen Reguler (Harian)
            </button>
            <button
              id="tab-seasonal"
              type="button"
              onClick={() => onSeasonChange('seasonal')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer ${
                activeSeason === 'seasonal'
                  ? 'bg-white text-emerald-800 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Musiman (Pre-Order)</span>
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            </button>
          </div>

          {/* Commodity Category Filter Dropdown */}
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <select
              id="category-filter"
              value={activeCategory}
              onChange={(e) => onCategoryChange(e.target.value as CategorySlug)}
              className="text-xs font-semibold bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
            >
              <option value="all">Semua Kategori Hasil Bumi</option>
              <option value="rempah">Cabai, Bawang & Rempah</option>
              <option value="sayur">Sayuran Daun & Hortikultura</option>
              <option value="buah">Buah-buahan Segar</option>
              <option value="palawija">Padi & Palawija</option>
            </select>
            <button
              id="btn-reset-filter"
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-slate-500 hover:text-emerald-700 px-2 py-1 cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
