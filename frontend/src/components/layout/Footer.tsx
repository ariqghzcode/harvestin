'use client';

import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
        <p>© 2026 HarvestIn Indonesia • Arsitektur Node.js Express, PostGIS & MinIO S3</p>
        <div className="flex items-center space-x-4">
          <span>Model Negosiasi inDrive Terbuka</span>
          <span>•</span>
          <span>Peta Radius Spasial OpenStreetMap</span>
          <span>•</span>
          <span className="font-semibold text-emerald-700">Data Simulasi Prototipe</span>
        </div>
      </div>
    </footer>
  );
};
