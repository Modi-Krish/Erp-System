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
    <div className="min-h-screen bg-[var(--ln-bg)] text-[var(--ln-text-primary)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Soft abstract background elements */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-100 rounded-full blur-[100px] pointer-events-none opacity-50" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-green-100 rounded-full blur-[100px] pointer-events-none opacity-50" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--ln-accent)] text-white shadow-lg shadow-[var(--ln-accent)]/20 mb-6">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">
          Mini ERP <span className="text-[var(--ln-accent)]">+ CRM</span>
        </h2>
        <p className="mt-2 text-sm text-[var(--ln-text-secondary)]">
          Sign in to access your business operations dashboard
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        {/* Surface Container Card */}
        <div className="bg-white border border-[var(--ln-border)] py-8 px-6 shadow-xl rounded-2xl sm:px-10">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-[var(--ln-danger-bg)] border border-[var(--ln-danger)]/30 text-[var(--ln-danger)] flex items-center space-x-3 text-sm font-medium">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@erp.com"
                className="w-full px-3 py-2.5 ln-input text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2.5 ln-input text-sm"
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

          {/* Quick Role Presets */}
          <div className="mt-8 pt-6 border-t border-[var(--ln-border)]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ln-text-secondary)] mb-4 text-center">
              Quick Role Test Logins
            </p>
            <div className="grid grid-cols-2 gap-2">
              {quickRoles.map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => handleQuickLogin(r.email, r.pass)}
                  className="px-3 py-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 border border-gray-100 active:scale-95 text-[var(--ln-text-primary)] text-sm transition-all flex flex-col items-center"
                >
                  <span className="font-semibold">{r.role}</span>
                  <span className="text-xs text-[var(--ln-text-secondary)]">{r.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
