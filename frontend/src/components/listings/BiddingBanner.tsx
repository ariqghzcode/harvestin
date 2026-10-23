'use client';

import React from 'react';

export const BiddingBanner: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white rounded-2xl p-4 shadow-sm relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-emerald-200">
            0% Biaya Admin Platform
          </span>
        </div>
        <h3 className="text-sm font-bold mt-1 text-white">
          Negosiasi Langsung Petani &amp; UMKM
        </h3>
        <p className="text-xs text-emerald-100/90 mt-1">
          Ajukan tawaran kuantitas grosir dan harga per kg yang diinginkan. Pelunasan tunai (COD) atau transfer langsung saat serah terima panen.
        </p>
      </div>
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-600/20 rounded-full blur-xl pointer-events-none"></div>
    </div>
  );
};
