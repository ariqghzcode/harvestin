'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, isAuthenticated, user } = useAuth();

  // Mode: 'login' or 'register'
  const modeParam = searchParams.get('mode');
  const [mode, setMode] = useState<'login' | 'register'>(
    modeParam === 'register' ? 'register' : 'login'
  );

  useEffect(() => {
    if (modeParam === 'register') {
      setMode('register');
    } else if (modeParam === 'login') {
      setMode('login');
    }
  }, [modeParam]);

  // If already authenticated, redirect to home
  useEffect(() => {
    if (isAuthenticated && user) {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  // Role: 'umkm' (pembeli) or 'farmer' (petani)
  const [selectedRole, setSelectedRole] = useState<'umkm' | 'farmer'>('umkm');

  // Form Fields
  const [name, setName] = useState('Ibu Siti Rohmah');
  const [phoneNumber, setPhoneNumber] = useState('812-3456-7890');
  const [email, setEmail] = useState('busiti@warung.id');
  const [password, setPassword] = useState('HarvestIn2026!');
  const [showPassword, setShowPassword] = useState(false);

  // UMKM Specific Fields
  const [businessName, setBusinessName] = useState('Warung Nasi Bu Siti');
  const [locationAddress, setLocationAddress] = useState(
    'Jl. Holis No. 88, Bandung Kulon (Warung Bu Siti)'
  );
  const [districtName, setDistrictName] = useState('Bandung Kulon');

  // Farmer Specific Fields
  const [farmName, setFarmName] = useState('Kebun Cabai Cibodas');
  const [poktanName, setPoktanName] = useState('Kelompok Tani Cibodas Mandiri');

  // Agreement
  const [agreedTerms, setAgreedTerms] = useState(true);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // 1-Click Demo Credentials
  const handleFillDemo = (demoRole: 'umkm' | 'farmer') => {
    setErrorMsg(null);
    if (demoRole === 'umkm') {
      setEmail('busiti@warung.id');
      setPassword('HarvestIn2026!');
      setName('Bu Siti Rohmah');
      setPhoneNumber('081234567890');
      setSelectedRole('umkm');
      setBusinessName('Warung Nasi Bu Siti');
      setDistrictName('Bandung Kulon');
    } else {
      setEmail('pakasepridwan@petani.id');
      setPassword('HarvestIn2026!');
      setName('Pak Asep Ridwan');
      setPhoneNumber('081847475220');
      setSelectedRole('farmer');
      setFarmName('Kebun Cibodas Sejahtera');
      setPoktanName('Kelompok Tani Cibodas Mandiri');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      await login(email, password);
      setSuccessMsg('Login berhasil! Mengalihkan ke beranda...');
      setTimeout(() => {
        router.push('/');
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login gagal, periksa email dan kata sandi Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!agreedTerms) {
      setErrorMsg('Harap setujui Ketentuan Transaksi Alokasi Panen Adil & Kebijakan Privasi.');
      return;
    }

    setIsLoading(true);

    try {
      // Clean phone number
      const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
      const formattedPhone = cleanPhone.startsWith('62')
        ? cleanPhone
        : cleanPhone.startsWith('0')
        ? cleanPhone
        : `0${cleanPhone}`;

      await register({
        name,
        email,
        password,
        phoneNumber: formattedPhone,
        role: selectedRole,
        businessName: selectedRole === 'umkm' ? businessName : undefined,
        districtName: selectedRole === 'umkm' ? districtName : undefined,
        farmName: selectedRole === 'farmer' ? farmName : undefined,
        poktanName: selectedRole === 'farmer' ? poktanName : undefined,
      });

      setSuccessMsg('Registrasi berhasil! Akun kemitraan Anda telah aktif.');
      setTimeout(() => {
        router.push('/');
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mendaftar. Silakan periksa kembali data Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#F8FAF9] text-gray-800 min-h-screen flex flex-col justify-between antialiased selection:bg-emerald-100 selection:text-emerald-900">
      {/* 1. TOP MINIMALIST BRAND HEADER */}
      <header className="w-full bg-white border-b border-gray-100 py-3.5 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700 font-extrabold text-xl shadow-xs group-hover:scale-105 transition-transform">
              🌾
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-gray-900 leading-none">
                Harvest<span className="text-emerald-700">In</span>
              </span>
              <span className="text-[11px] font-semibold text-gray-400 tracking-wider">
                KEMITRAAN AGRIBISNIS
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-gray-600">
          {mode === 'register' ? (
            <>
              <span className="hidden sm:inline">Sudah punya akun HarvestIn?</span>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className="px-4 py-1.5 rounded-lg border border-emerald-600 text-emerald-800 hover:bg-emerald-50 font-bold transition cursor-pointer"
              >
                Masuk
              </button>
            </>
          ) : (
            <>
              <span className="hidden sm:inline">Belum punya akun?</span>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                }}
                className="px-4 py-1.5 rounded-lg border border-emerald-600 text-emerald-800 hover:bg-emerald-50 font-bold transition cursor-pointer"
              >
                Daftar Akun Baru
              </button>
            </>
          )}

          <Link
            href="/"
            className="hidden md:inline-flex items-center gap-1 text-gray-400 hover:text-gray-700 text-xs font-semibold ml-2"
          >
            ← Kembali ke Peta
          </Link>
        </div>
      </header>

      {/* 2. MAIN SPLIT LAYOUT CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 flex justify-center items-start">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT HALF: Friendly Illustration & Story (~48%) */}
          <section className="lg:col-span-5 flex flex-col justify-start px-2 lg:px-4 lg:sticky lg:top-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs font-bold w-fit mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              Platform B2B Agrikultur Terbuka #1 Indonesia
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Bergabung dengan{' '}
              <span className="text-emerald-700 underline decoration-emerald-200 decoration-4 underline-offset-4">
                HarvestIn
              </span>
            </h1>

            <p className="mt-3 text-base sm:text-lg text-gray-600 leading-relaxed font-normal">
              Hubungkan petani dan usaha kecil, langsung dan transparan tanpa perantara spekulan.
            </p>

            {/* Illustration Card */}
            <div className="mt-6 relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm bg-gradient-to-b from-[#F2F8F3] to-[#E5F2E7] p-4 flex flex-col items-center">
              <img
                src="/Harvest.png"
                alt="Ilustrasi Petani Menyerahkan Keranjang Sayur Segar ke Pemilik Warung"
                className="w-full max-w-[390px] h-auto object-contain rounded-xl hover:scale-[1.01] transition-transform duration-300"
              />

              <div className="mt-4 w-full bg-white/80 backdrop-blur-xs rounded-xl p-3.5 border border-white flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🤝</span>
                  <div className="text-left">
                    <p className="text-xs font-bold text-gray-900">Alokasi Panen Adil &amp; Pasti</p>
                    <p className="text-[11px] text-gray-500">
                      Harga stabil bagi warung, pendapatan pasti bagi petani
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  100% Bebas Tengkulak
                </span>
              </div>
            </div>

            {/* Social Proof Stats Mini */}
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs">
                <p className="text-lg font-extrabold text-emerald-700">850+</p>
                <p className="text-[11px] text-gray-500 font-semibold">Petani Lokal</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs">
                <p className="text-lg font-extrabold text-emerald-700">1.400+</p>
                <p className="text-[11px] text-gray-500 font-semibold">Warung &amp; Kafe</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs">
                <p className="text-lg font-extrabold text-emerald-700">Rp0</p>
                <p className="text-[11px] text-gray-500 font-semibold">Biaya Registrasi</p>
              </div>
            </div>
          </section>

          {/* RIGHT HALF: Registration / Login Form Card (~52%) */}
          <section className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xl shadow-gray-200/40 p-6 sm:p-8 md:p-10 relative">
              {/* Step / Mode Indicator Header */}
              <div className="flex items-center justify-between pb-5 border-b border-gray-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900">
                      {mode === 'register' ? 'Langkah 1 dari 2' : 'Masuk Akun'}
                    </span>
                    <span className="text-xs font-medium text-gray-400">
                      {mode === 'register'
                        ? '• Informasi Dasar & Peran'
                        : '• Masuk ke Sesi Pengguna'}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">
                    {mode === 'register' ? 'Buat Akun Kemitraan' : 'Masuk ke HarvestIn'}
                  </h2>
                </div>
                {/* Progress Bar Tracker for Register */}
                {mode === 'register' && (
                  <div className="w-24 sm:w-32 bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full w-1/2 rounded-full"></div>
                  </div>
                )}
              </div>

              {/* Toggle Mode Pills */}
              <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl my-5 text-xs font-bold text-gray-600">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'hover:text-gray-900'
                  }`}
                >
                  Masuk (Login)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                  }}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'hover:text-gray-900'
                  }`}
                >
                  Daftar (Register)
                </button>
              </div>

              {/* Alert Feedback */}
              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <span>🎉</span>
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Role Selector Section (Prominently featured as in template) */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Kamu mendaftar / masuk sebagai apa? <span className="text-red-500">*</span>
                </label>

                {/* 2 Large Selectable Cards from Template */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" id="role-selector">
                  {/* Option 1: Pembeli (UMKM) */}
                  <div
                    id="card-buyer"
                    onClick={() => {
                      setSelectedRole('umkm');
                      if (mode === 'login' && email.includes('petani')) {
                        setEmail('busiti@warung.id');
                      }
                    }}
                    className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all hover:shadow-md flex flex-col justify-between group ${
                      selectedRole === 'umkm'
                        ? 'border-emerald-600 bg-emerald-50/50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-11 h-11 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-2xl shadow-2xs group-hover:scale-105 transition-transform">
                        🏪
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-white text-xs ${
                          selectedRole === 'umkm' ? 'bg-emerald-600' : 'hidden'
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                    <div className="mt-3">
                      <p
                        className={`font-extrabold text-sm sm:text-base leading-tight ${
                          selectedRole === 'umkm' ? 'text-emerald-900' : 'text-gray-900'
                        }`}
                      >
                        Saya Pembeli
                      </p>
                      <p
                        className={`text-xs font-medium mt-0.5 ${
                          selectedRole === 'umkm' ? 'text-emerald-700' : 'text-gray-500'
                        }`}
                      >
                        (Warung, Kafe, Katering)
                      </p>
                      <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                        Pesan kuota panen segar langsung dari kebun dengan harga pasti sebelum
                        petik.
                      </p>
                    </div>
                  </div>

                  {/* Option 2: Petani / Pemasok */}
                  <div
                    id="card-farmer"
                    onClick={() => {
                      setSelectedRole('farmer');
                      if (mode === 'login' && email.includes('warung')) {
                        setEmail('pakasepridwan@petani.id');
                      }
                    }}
                    className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all hover:shadow-md flex flex-col justify-between group ${
                      selectedRole === 'farmer'
                        ? 'border-emerald-600 bg-emerald-50/50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-2xl shadow-2xs group-hover:scale-105 transition-transform">
                        🌱
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-white text-xs ${
                          selectedRole === 'farmer' ? 'bg-emerald-600' : 'hidden'
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                    <div className="mt-3">
                      <p
                        className={`font-extrabold text-sm sm:text-base leading-tight ${
                          selectedRole === 'farmer' ? 'text-emerald-900' : 'text-gray-900'
                        }`}
                      >
                        Saya Petani / Pemasok
                      </p>
                      <p
                        className={`text-xs font-medium mt-0.5 ${
                          selectedRole === 'farmer' ? 'text-emerald-700' : 'text-gray-500'
                        }`}
                      >
                        Kelompok tani atau pemilik kebun
                      </p>
                      <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                        Terbitkan jadwal petik, dapatkan pesanan pasti kuliner sebelum panen raya.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. CONDITIONAL FORMS */}
              {mode === 'login' ? (
                /* FORM LOGIN */
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                    >
                      Alamat Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        id="login-email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.id"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400 text-sm">
                        ✉️
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
                      >
                        Kata Sandi <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] text-emerald-700 hover:underline cursor-pointer">
                        Lupa sandi?
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="login-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 text-xs font-semibold cursor-pointer"
                      >
                        {showPassword ? 'Sembunyikan' : 'Lihat'}
                      </button>
                    </div>
                  </div>

                  {/* Primary Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3.5 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-extrabold text-base shadow-md shadow-emerald-700/25 transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
                    >
                      <span>{isLoading ? 'Memproses Masuk...' : 'Masuk Sekarang'}</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </button>
                  </div>

                  {/* Quick 1-Click Demo Buttons */}
                  <div className="pt-4 border-t border-gray-100">
                    <p className="text-[11px] font-bold text-gray-400 text-center uppercase tracking-wider mb-2.5">
                      AKUN UJI COBA DEMO (1-KLIK)
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleFillDemo('umkm')}
                        className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold text-left transition cursor-pointer"
                      >
                        <span className="block font-black text-xs">🏪 Demo UMKM</span>
                        <span className="text-[11px] font-normal text-emerald-700 block">
                          Warung Bu Siti (Bandung)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFillDemo('farmer')}
                        className="p-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold text-left transition cursor-pointer"
                      >
                        <span className="block font-black text-xs">👨‍🌾 Demo Petani</span>
                        <span className="text-[11px] font-normal text-amber-700 block">
                          Pak Asep (Poktan Cibodas)
                        </span>
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* FORM REGISTER (Faithfully mirroring code.html) */
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {/* Nama Lengkap / Usaha */}
                  <div>
                    <label
                      htmlFor="nama"
                      className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                    >
                      Nama Lengkap / Nama Pemilik Usaha <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="nama"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Pak Asep Ridwan / Bu Siti"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400 text-sm">
                        👤
                      </div>
                    </div>
                  </div>

                  {/* Nomor WhatsApp & Trust Line */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="whatsapp"
                        className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
                      >
                        Nomor WhatsApp Aktif <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        Untuk koordinasi kirim
                      </span>
                    </div>
                    <div className="relative flex rounded-xl border border-gray-200 bg-gray-50/50 overflow-hidden focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-600 focus-within:border-emerald-600 transition">
                      <span className="inline-flex items-center px-3.5 text-xs font-bold text-gray-600 bg-gray-100 border-r border-gray-200 select-none">
                        🇮🇩 +62
                      </span>
                      <input
                        type="tel"
                        id="whatsapp"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="812-xxxx-xxxx"
                        className="flex-1 px-3 py-2.5 text-sm font-semibold text-gray-900 bg-transparent placeholder-gray-400 focus:outline-none"
                      />
                      <div className="pr-3.5 flex items-center text-gray-400 text-sm">📱</div>
                    </div>
                    {/* Trust Line */}
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                      <svg
                        className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM11 14a1 1 0 11-2 0 1 1 0 012 0zm0-7a1 1 0 10-2 0v3a1 1 0 102 0V7z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Nomor WhatsApp hanya dibagikan setelah pesanan dibuat.</span>
                    </p>
                  </div>

                  {/* Alamat Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                    >
                      Alamat Email Aktif <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        id="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@usaha.id"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition"
                      />
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400 text-sm">
                        ✉️
                      </div>
                    </div>
                  </div>

                  {/* Kata Sandi */}
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5"
                    >
                      Kata Sandi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 text-xs font-semibold cursor-pointer"
                      >
                        {showPassword ? 'Sembunyikan' : 'Lihat'}
                      </button>
                    </div>
                  </div>

                  {/* Role Specific Fields: UMKM (Pembeli) */}
                  {selectedRole === 'umkm' ? (
                    <div className="p-3.5 rounded-2xl bg-emerald-50/40 border border-emerald-100 space-y-3">
                      <div>
                        <label
                          htmlFor="business-name"
                          className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1"
                        >
                          Nama Usaha / Warung Kuliner
                        </label>
                        <input
                          type="text"
                          id="business-name"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="Contoh: Warung Nasi Bu Siti"
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      {/* Lokasi Usaha with Map Pin Picker */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="lokasi"
                            className="block text-xs font-bold text-gray-700 uppercase tracking-wider"
                          >
                            Lokasi Usaha / Dapur <span className="text-red-500">*</span>
                          </label>
                          <span className="text-[11px] text-gray-400">Kota Bandung &amp; sekitarnya</span>
                        </div>

                        <div className="relative flex items-center rounded-xl border border-gray-200 bg-white hover:bg-white focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-600 focus-within:border-emerald-600 transition overflow-hidden">
                          <div className="pl-3.5 pr-2 text-emerald-700 flex items-center">
                            <svg
                              className="w-5 h-5 animate-bounce"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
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
                          </div>
                          <input
                            type="text"
                            id="lokasi"
                            value={locationAddress}
                            onChange={(e) => {
                              setLocationAddress(e.target.value);
                              setDistrictName(e.target.value);
                            }}
                            placeholder="Ketik alamat atau pilih di peta"
                            className="w-full py-2 text-sm font-semibold text-gray-900 bg-transparent placeholder-gray-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setLocationAddress('Jl. Sukajadi No. 112, Bandung (Warung Bu Siti)');
                              setDistrictName('Sukajadi');
                            }}
                            className="px-3 py-1 mr-1.5 rounded-lg bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 flex items-center gap-1 shadow-2xs cursor-pointer whitespace-nowrap"
                          >
                            <span>🗺️</span>
                            <span className="hidden sm:inline">Pilih di Peta</span>
                          </button>
                        </div>

                        <p className="mt-1.5 text-xs text-gray-500 font-medium flex items-center gap-1">
                          <span className="text-emerald-700 font-bold">ℹ️</span>
                          <span>
                            Dipakai untuk mencari panen terdekat dan menghitung estimasi jarak
                            pengantaran kebun.
                          </span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Role Specific Fields: Farmer (Petani / Pemasok) */
                    <div className="p-3.5 rounded-2xl bg-amber-50/40 border border-amber-100 space-y-3">
                      <div>
                        <label
                          htmlFor="farm-name"
                          className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1"
                        >
                          Nama Kebun / Lahan
                        </label>
                        <input
                          type="text"
                          id="farm-name"
                          value={farmName}
                          onChange={(e) => setFarmName(e.target.value)}
                          placeholder="Contoh: Kebun Sayur Cibodas"
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="poktan-name"
                          className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1"
                        >
                          Kelompok Tani (Poktan / Gapoktan)
                        </label>
                        <input
                          type="text"
                          id="poktan-name"
                          value={poktanName}
                          onChange={(e) => setPoktanName(e.target.value)}
                          placeholder="Contoh: Poktan Cibodas Mandiri"
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>
                  )}

                  {/* Syarat & Ketentuan Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600 border-gray-300 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-xs text-gray-500 leading-snug">
                        Saya menyetujui{' '}
                        <a href="#" className="text-emerald-800 font-bold hover:underline">
                          Ketentuan Transaksi Alokasi Panen Adil
                        </a>{' '}
                        dan{' '}
                        <a href="#" className="text-emerald-800 font-bold hover:underline">
                          Kebijakan Privasi
                        </a>{' '}
                        HarvestIn.
                      </span>
                    </label>
                  </div>

                  {/* Primary Green Action Button "Daftar" */}
                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3.5 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white font-extrabold text-base shadow-md shadow-emerald-700/25 transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50"
                    >
                      <span>
                        {isLoading
                          ? 'Mendaftarkan Akun...'
                          : 'Daftar Sekarang (Lanjut ke Dashboard)'}
                      </span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Link Switcher */}
              <div className="text-center pt-5 border-t border-gray-100 mt-5">
                <p className="text-sm text-gray-600">
                  {mode === 'register' ? 'Sudah punya akun?' : 'Belum memiliki akun kemitraan?'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode(mode === 'register' ? 'login' : 'register');
                      setErrorMsg(null);
                    }}
                    className="font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
                  >
                    {mode === 'register' ? 'Masuk di sini' : 'Daftar sekarang'}
                  </button>
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* 4. SIMPLE FOOTER WITH SIMULATED DATA NOTE (From code.html template) */}
      <footer className="w-full border-t border-gray-200/60 bg-white py-4 px-6 md:px-12 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <span className="font-bold text-gray-700">HarvestIn Indonesia</span>
          <span>•</span>
          <span>Platform Kemitraan Agrikultur Adil</span>
          <span>•</span>
          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[11px] font-semibold">
            PostgreSQL + PostGIS &amp; MinIO
          </span>
        </div>
        <div className="flex items-center gap-4 font-semibold text-gray-500 justify-center">
          <Link href="/" className="hover:text-emerald-700 transition">
            Peta Geospasial
          </Link>
          <a href="#" className="hover:text-emerald-700 transition">
            Pusat Bantuan
          </a>
          <a href="#" className="hover:text-emerald-700 transition">
            Panduan Petani
          </a>
          <a href="#" className="hover:text-emerald-700 transition">
            Panduan Warung &amp; Kuliner
          </a>
        </div>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAF9]">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
