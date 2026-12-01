import React, { useState } from 'react';
import { Lock, ShieldCheck, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRoleHint?: 'admin' | 'customer';
  onSuccess?: (role: 'admin' | 'customer') => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  defaultRoleHint,
  onSuccess,
}) => {
  const { customers, loginWithDemo, registerDemoCustomer } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(
    defaultRoleHint === 'admin' ? 'admin.demo@nusakarya.test' : 'sari.demo@nusakarya.test'
  );
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('demo1234');

  if (!isOpen) return null;

  const demoPresets = customers.filter((c) => c.isDemo).slice(0, 4);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginWithDemo(email, password);
      if (!res.ok) {
        setError(res.error || 'Gagal masuk.');
      } else {
        const matched = customers.find(
          (c) => c.demoEmail.toLowerCase() === email.trim().toLowerCase()
        );
        onSuccess?.(matched?.role || 'customer');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string, demoPassword: string, role: 'admin' | 'customer') => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    setSubmitting(true);
    try {
      const res = await loginWithDemo(demoEmail, demoPassword);
      if (res.ok) {
        onSuccess?.(role);
        onClose();
      } else {
        setError(res.error || 'Gagal masuk akun demo.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!regEmail.includes('@') || regName.trim().length < 2) {
      setError('Mohon isi nama lengkap dan format email demo yang valid (mis. nama@demo.test).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await registerDemoCustomer({
        name: regName,
        demoEmail: regEmail,
        phone: regPhone || '0812-0000-0000',
        city: regCity || 'Jakarta',
        address: regAddress || 'Alamat Latihan Demo',
        demoPassword: regPassword || 'demo1234',
      });
      if (!res.ok) {
        setError(res.error || 'Gagal mendaftar.');
      } else {
        onSuccess?.('customer');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1D1A]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl max-w-lg w-full overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E5E0D8] bg-white">
          <div>
            <p className="text-xs font-medium text-[#8B5A2B]">
              Akses Latihan · Akun Demo
            </p>
            <h2 id="login-modal-title" className="font-display text-2xl font-semibold text-[#1F1D1A]">
              {mode === 'login' ? 'Masuk ke NusaKarya' : 'Buat Akun Pelanggan Demo'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 text-[#5C554C] hover:text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Switch */}
          <div className="flex items-center gap-1 p-1 bg-[#EDE9E0] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#1F1D1A] shadow-sm'
                  : 'text-[#5C554C] hover:text-[#1F1D1A]'
              }`}
            >
              Masuk Akun Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#1F1D1A] shadow-sm'
                  : 'text-[#5C554C] hover:text-[#1F1D1A]'
              }`}
            >
              Daftar Pelanggan Demo
            </button>
          </div>

          <div className="bg-[#F2EFE9] border border-[#E5E0D8] rounded-lg px-4 py-3 text-xs text-[#5C554C] leading-relaxed">
            Gunakan akun demo simulasi di bawah untuk mencoba fitur belanja, unggah bukti transfer,
            maupun panel admin. Jangan gunakan email pribadi asli.
          </div>

          {error && (
            <div className="bg-[#FDF2F2] border border-[#E8C5C5] text-[#8E2A2A] text-xs px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <>
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1.5">
                    Email Akun Demo
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contoh: admin.demo@nusakarya.test"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1.5">
                    Kata Sandi Demo
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="demo1234"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] disabled:opacity-50 transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>{submitting ? 'Memverifikasi...' : 'Masuk Sekarang'}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-[#E5E0D8]">
                <p className="text-xs font-medium text-[#5C554C] mb-3">
                  Klik cepat untuk masuk dengan akun demo:
                </p>
                <div className="space-y-2">
                  {demoPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        handleQuickDemoLogin(preset.demoEmail, preset.demoPassword, preset.role)
                      }
                      className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#E5E0D8] rounded-lg hover:border-[#1F1D1A] transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {preset.role === 'admin' ? (
                          <ShieldCheck className="w-4 h-4 text-[#8B5A2B] shrink-0" />
                        ) : (
                          <User className="w-4 h-4 text-[#5C554C] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1F1D1A] truncate">
                            {preset.name}
                          </p>
                          <p className="text-xs text-[#736B60] font-mono truncate">
                            {preset.demoEmail} · sandi: {preset.demoPassword}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[#8B5A2B] shrink-0 ml-2">
                        {preset.role === 'admin' ? 'Admin' : 'Pelanggan'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Mis: Nadia Demo"
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    No. Telepon Demo
                  </label>
                  <input
                    type="text"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0812-0000-4004"
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Email Demo Fiktif (Akhiran .test)
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nadia.demo@nusakarya.test"
                  className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">Kota</label>
                  <input
                    type="text"
                    required
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="Yogyakarta"
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    Kata Sandi Demo
                  </label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Alamat Pengiriman Demo
                </label>
                <input
                  type="text"
                  required
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Jl. Malioboro Selatan No. 10 (Simulasi)"
                  className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Menyimpan ke Database...' : 'Daftar & Masuk sebagai Pelanggan Demo'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
