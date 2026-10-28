'use client';

import React, { useEffect, useRef } from 'react';
import { Farmer, UmkmLocation } from '@/types';
import L from 'leaflet';

interface LeafletMapProps {
  farmers: Farmer[];
  umkm: UmkmLocation;
  radiusKm: number;
  onOpenDeal: (
    commodity: string,
    farmerName: string,
    price: number,
    unit: string,
    farmerId?: string | number,
    listingId?: string
  ) => void;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  farmers,
  umkm,
  radiusKm,
  onOpenDeal,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const mapCenter: [number, number] = [-6.8242, 107.6180];
      const map = L.map(mapContainerRef.current).setView(mapCenter, 11);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      // Add UMKM Marker (Warung Bu Siti)
      const umkmIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #0f172a; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 3px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.2); cursor: pointer;">🏪</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      L.marker([umkm.lat, umkm.lng], { icon: umkmIcon })
        .addTo(map)
        .bindPopup(`
          <div style="padding: 12px; font-family: var(--font-nunito-sans), sans-serif;">
            <h4 style="font-weight: 800; font-size: 13px; margin: 0 0 4px 0; color: #0f172a;">${umkm.name === 'Guest' ? 'Titik Acuan Pencarian (Mode Tamu)' : `Lokasi ${umkm.name} (${umkm.businessType})`}</h4>
            <p style="margin: 0; font-size: 11px; color: #64748b;">${umkm.name === 'Guest' ? `Koordinat acuan pencarian komoditas pertanian terdekat di ${umkm.district}.` : 'Titik acuan radius pencarian komoditas pertanian terdekat.'}</p>
          </div>
        `);

      const markersLayer = L.layerGroup().addTo(map);
      markersLayerRef.current = markersLayer;
      mapInstanceRef.current = map;
    }

    return () => {
      // Map cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [umkm]);

  // Update Radius Circle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
    }

    radiusCircleRef.current = L.circle([umkm.lat, umkm.lng], {
      color: '#2e7d32',
      fillColor: '#2e7d32',
      fillOpacity: 0.08,
      radius: radiusKm * 1000,
    }).addTo(map);
  }, [radiusKm, umkm]);

  // Update Markers when filtered farmers change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    farmers.forEach((f) => {
      const isReady = f.status === 'ready';
      const color = isReady ? '#2e7d32' : '#f59e0b';
      const emoji = isReady ? '🌿' : '🗓️';

      const customIcon = L.divIcon({
        className: 'custom-pin',
        html: `<div style="background-color: ${color}; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; border: 2.5px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.25); cursor: pointer;">${emoji}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([f.lat, f.lng], { icon: customIcon });

      const popupContent = document.createElement('div');
      popupContent.style.padding = '12px';
      popupContent.style.fontFamily = 'var(--font-nunito-sans), sans-serif';
      popupContent.style.width = '220px';

      popupContent.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: ${color};">
            ${isReady ? 'Ready Stock' : 'Panen Musiman'}
          </span>
          <span style="font-size: 10px; font-weight: 700; color: #64748b;">${f.distance}</span>
        </div>
        <h4 style="font-weight: 800; font-size: 13px; margin: 0 0 2px 0; color: #0f172a;">${f.name}</h4>
        <p style="margin: 0 0 6px 0; font-size: 11px; color: #64748b;">${f.group}</p>
        <div style="background-color: #f1f5f9; padding: 6px; border-radius: 6px; font-size: 11px; margin-bottom: 8px;">
          <strong>${f.commodity}</strong><br>
          <span style="color: #2e7d32; font-weight: 800;">Rp ${f.price.toLocaleString('id-ID')} / ${f.unit}</span>
        </div>
      `;

      const ctaBtn = document.createElement('button');
      ctaBtn.innerText = 'Tawar Harga Langsung';
      ctaBtn.style.width = '100%';
      ctaBtn.style.backgroundColor = '#2e7d32';
      ctaBtn.style.color = 'white';
      ctaBtn.style.border = 'none';
      ctaBtn.style.padding = '6px 8px';
      ctaBtn.style.borderRadius = '6px';
      ctaBtn.style.fontSize = '11px';
      ctaBtn.style.fontWeight = '700';
      ctaBtn.style.cursor = 'pointer';

      ctaBtn.onclick = () => {
        onOpenDeal(f.commodity, f.name, f.price, f.unit, f.id, f.listingId);
      };

      popupContent.appendChild(ctaBtn);
      marker.bindPopup(popupContent);
      markersLayer.addLayer(marker);
    });
  }, [farmers, onOpenDeal]);

  return (
    <section className="lg:col-span-7 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm relative overflow-hidden flex flex-col h-[640px]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            Peta Lokasi Petani Tangan Pertama
          </h2>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
            PostGIS Spatial Query
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block"></span> Ready Stock
          </span>
          <span className="flex items-center gap-1 text-slate-600">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span> Pre-Order Musiman
          </span>
        </div>
      </div>

      {/* LEAFLET MAP CONTAINER */}
      <div
        ref={mapContainerRef}
        id="map"
        className="w-full flex-1 rounded-xl z-10 border border-slate-200"
      ></div>

      {/* Micro Information Overlay */}
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Klik pin petani di peta untuk melihat profil kebun atau ajukan tawaran harga langsung.
        </span>
        <span className="font-bold text-emerald-700" id="found-count">
          Menampilkan {farmers.length} Kebun Tani
        </span>
      </div>
    </section>
  );
};
