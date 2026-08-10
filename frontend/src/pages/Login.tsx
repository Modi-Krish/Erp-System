import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, LogIn, AlertCircle } from 'lucide-react';
import { Button } from '../components/common/Button';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  const quickRoles = [
    { role: 'Admin', email: 'admin@erp.com', pass: 'admin123' },
    { role: 'Sales', email: 'sales@erp.com', pass: 'sales123' },
    { role: 'Warehouse', email: 'warehouse@erp.com', pass: 'warehouse123' },
    { role: 'Accounts', email: 'accounts@erp.com', pass: 'accounts123' },
  ];

  return (
    <div className="min-h-screen bg-[#FFFBFE] text-[#1C1B1F] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Signature MD3 Organic Blur Shapes */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#6750A4]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#7D5260]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10 animate-fadeIn">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-[24px] bg-[#6750A4] text-white shadow-lg shadow-[#6750A4]/25 mb-4">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-[#1C1B1F] tracking-tight">
          Mini ERP <span className="text-[#6750A4]">+ CRM</span>
        </h2>
        <p className="mt-2 text-sm text-[#49454F]">
          Sign in to access your business operations dashboard
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        {/* Surface Container Card (32px radius) */}
        <div className="bg-[#F3EDF7] border border-[#79747E]/20 py-8 px-6 shadow-xl rounded-[32px] sm:px-10 animate-scaleUp">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-[#FCE8E6] border border-[#EA4335]/30 text-[#C5221F] flex items-center space-x-3 text-xs font-semibold">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-[#49454F] uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@erp.com"
                className="w-full px-4 py-3.5 text-sm text-[#1C1B1F] bg-[#E7E0EC] rounded-t-xl rounded-b-none border-b-2 border-[#79747E] focus:border-[#6750A4] focus:bg-[#ECE6F0] focus:outline-none transition-colors duration-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#49454F] uppercase tracking-wider mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3.5 text-sm text-[#1C1B1F] bg-[#E7E0EC] rounded-t-xl rounded-b-none border-b-2 border-[#79747E] focus:border-[#6750A4] focus:bg-[#ECE6F0] focus:outline-none transition-colors duration-200"
              />
            </div>

            <Button
              type="submit"
              variant="filled"
              size="lg"
              fullWidth
              disabled={loading}
              icon={LogIn}
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </Button>
          </form>

          {/* Quick Role Presets (Tonal Chips) */}
          <div className="mt-8 pt-6 border-t border-[#79747E]/20">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#49454F] mb-3 text-center">
              Quick Role Test Logins
            </p>
            <div className="grid grid-cols-2 gap-2">
              {quickRoles.map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => handleQuickLogin(r.email, r.pass)}
                  className="px-3 py-2.5 rounded-full bg-[#E8DEF8] hover:bg-[#E8DEF8]/80 active:scale-95 text-[#1D192B] text-xs transition-all duration-200 flex flex-col items-center"
                >
                  <span className="font-bold">{r.role}</span>
                  <span className="text-[10px] text-[#49454F]">{r.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
