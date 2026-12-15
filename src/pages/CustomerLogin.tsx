import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/Toast';
import { BrandLogo } from '../components/BrandLogo';
import { Mail, KeyRound, ArrowRight, ChevronLeft } from 'lucide-react';

export const CustomerLogin: React.FC = () => {
  const { loginCustomer, isCustomer } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isCustomer) {
      navigate(fromPath, { replace: true });
    }
  }, [isCustomer, navigate, fromPath]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginCustomer(email, password);
    if (res.success) {
      showToast('Selamat datang kembali di Avatar Meatshop!', 'success');
      navigate(fromPath, { replace: true });
    } else {
      showToast(res.message || 'Gagal masuk. Periksa kembali email dan password Anda.', 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-[#FF3B20] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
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
              Masuk Akun Pembeli
            </h1>
            <p className="text-stone-500 text-xs">
              Masuk untuk mempercepat proses checkout dan memantau riwayat pesanan Anda.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">Email</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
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
                  placeholder="Masukkan password"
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
              <span>Masuk Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-stone-100 text-center text-xs text-stone-500">
            Belum punya akun pembeli?{' '}
            <Link to="/register" state={{ from: { pathname: fromPath } }} className="font-bold text-[#FF3B20] hover:underline">
              Daftar di sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
