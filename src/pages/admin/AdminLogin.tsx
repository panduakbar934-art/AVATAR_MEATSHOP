import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../components/Toast';
import { BrandLogo } from '../../components/BrandLogo';
import { Mail, KeyRound, ArrowRight, ChevronLeft } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const { loginAdmin, isAdmin } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAdmin) {
      navigate(fromPath, { replace: true });
    }
  }, [isAdmin, navigate, fromPath]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const envConfigured =
      Boolean((import.meta.env.VITE_ADMIN_EMAIL || '').trim()) &&
      Boolean((import.meta.env.VITE_ADMIN_PASS || '').trim());

    if (!envConfigured) {
      showToast(
        'Konfigurasi admin (VITE_ADMIN_EMAIL & VITE_ADMIN_PASS) belum diatur di environment variables.',
        'error'
      );
      return;
    }

    const success = loginAdmin(email, password);
    if (success) {
      showToast('Login berhasil. Selamat datang di Panel Admin Avatar Meatshop.', 'success');
      navigate(fromPath, { replace: true });
    } else {
      showToast('Email atau password admin tidak valid.', 'error');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-[#FF3B20] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Website Pembeli</span>
        </Link>

        <div className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-4">
              <BrandLogo size="md" asLink={false} />
            </div>
            <h1
              className="text-2xl font-black text-[#191919] tracking-tight"
              style={{ fontFamily: 'Plus Jakarta Sans' }}
            >
              Admin Dashboard Login
            </h1>
            <p className="text-stone-500 text-xs">
              Masuk untuk mengelola katalog produk, stok inventaris, dan pesanan pelanggan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Email Admin</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@avatarmeatshop.com"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-sm pl-10 focus:outline-none focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
                />
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password admin"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-sm pl-10 focus:outline-none focus:ring-2 focus:ring-[#FF3B20] focus:bg-white"
                />
                <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#FF3B20] hover:bg-[#D92B17] text-white font-bold text-sm uppercase tracking-wider shadow-md shadow-[#FF3B20]/25 transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <span>Masuk ke Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
