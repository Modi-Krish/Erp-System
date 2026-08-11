import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardStats } from '../types';
import { KPICard } from '../components/common/KPICard';
import { Badge } from '../components/common/Badge';
import {
  Users,
  Package,
  AlertTriangle,
  FileText,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';

// Mock data for the charts since backend doesn't provide time-series data yet
const mockChartData = [
  { name: 'Mon', website: 4, ads: 3, referral: 2 },
  { name: 'Tue', website: 5, ads: 4, referral: 3 },
  { name: 'Wed', website: 7, ads: 6, referral: 4 },
  { name: 'Thu', website: 12, ads: 9, referral: 5 },
  { name: 'Fri', website: 9, ads: 7, referral: 4 },
  { name: 'Sat', website: 15, ads: 12, referral: 8 },
  { name: 'Sun', website: 18, ads: 15, referral: 9 },
];

const mockActivityData = Array.from({ length: 14 }).map((_, i) => ({
  day: `Day ${i + 1}`,
  activity: Math.floor(Math.random() * 20) + 5
}));

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-[var(--ln-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = stats?.kpis;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--ln-text-primary)] tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm text-[var(--ln-text-secondary)] mt-1">
          Real-time overview of business CRM, products, inventory, and sales
        </p>
      </div>

      {/* Low stock warning alert banner */}
      {kpis && kpis.lowStockProducts > 0 && (
        <div className="p-4 rounded-xl bg-[var(--ln-warning-bg)] border border-[var(--ln-warning)]/30 text-[var(--ln-warning)] flex items-center shadow-sm">
          <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0" />
          <span className="text-sm font-medium">
            Low Stock Warning: {kpis.lowStockProducts} product(s) have reached or fallen below minimum stock thresholds.
          </span>
        </div>
      )}

      {/* Main Charts & KPIs Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Area Chart: New Customers */}
        <div className="lg:col-span-6 ln-card p-6 flex flex-col">
          <h3 className="text-base font-semibold text-[var(--ln-text-primary)] mb-6">New customers</h3>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorWebsite" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAds" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ fontSize: '12px' }}
                  labelStyle={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="website" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorWebsite)" />
                <Area type="monotone" dataKey="ads" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorAds)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Activity (Mocking the heatmap with a bar chart for simplicity & similar visual weight) */}
        <div className="lg:col-span-4 ln-card p-6 flex flex-col">
          <h3 className="text-base font-semibold text-[var(--ln-text-primary)] mb-6 flex items-center">
            <Activity className="w-5 h-5 mr-2 text-[var(--ln-text-secondary)]" />
            Activity
          </h3>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockActivityData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" hide />
                <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="activity" fill="#818CF8" radius={[4, 4, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side KPIs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <KPICard
            title="Total Customers"
            value={kpis?.totalCustomers || 0}
            subtitle={`${kpis?.activeCustomers || 0} Active`}
          />
          <KPICard
            title="Total Products"
            value={kpis?.totalProducts || 0}
            subtitle={`${kpis?.totalStockCount || 0} In Stock`}
          />
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Challans */}
        <div className="ln-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--ln-text-primary)] flex items-center space-x-2">
              <FileText className="w-5 h-5 text-[var(--ln-info)]" />
              <span>Recent Sales Challans</span>
            </h3>
            <span className="text-[11px] text-[var(--ln-text-secondary)] font-bold uppercase tracking-wider">Latest 5</span>
          </div>

          <div className="divide-y divide-[var(--ln-border)]">
            {stats?.recentChallans.length === 0 ? (
              <p className="text-sm text-[var(--ln-text-secondary)] py-4 text-center">No challans recorded yet.</p>
            ) : (
              stats?.recentChallans.map((c) => (
                <div key={c.id} className="py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ln-text-primary)]">{c.challan_number}</p>
                    <p className="text-xs text-[var(--ln-text-secondary)] mt-0.5">{c.customer_name} ({c.business_name})</p>
                  </div>
                  <div className="text-right flex items-center space-x-4">
                    <div>
                      <p className="text-sm font-semibold text-[var(--ln-text-primary)]">{c.total_quantity} items</p>
                      <p className="text-xs text-[var(--ln-text-secondary)] mt-0.5">
                        {new Date(c.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        c.status === 'CONFIRMED' ? 'emerald' : c.status === 'DRAFT' ? 'amber' : 'rose'
                      }
                    >
                      {c.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Stock Movements */}
        <div className="ln-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--ln-text-primary)] flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-[var(--ln-success)]" />
              <span>Recent Stock Movements</span>
            </h3>
            <span className="text-[11px] text-[var(--ln-text-secondary)] font-bold uppercase tracking-wider">Latest 5</span>
          </div>

          <div className="divide-y divide-[var(--ln-border)]">
            {stats?.recentMovements.length === 0 ? (
              <p className="text-sm text-[var(--ln-text-secondary)] py-4 text-center">No stock movements yet.</p>
            ) : (
              stats?.recentMovements.map((m) => (
                <div key={m.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2.5 rounded-lg ${
                        m.movement_type === 'IN'
                          ? 'bg-[var(--ln-success-bg)] text-[var(--ln-success)]'
                          : 'bg-[var(--ln-danger-bg)] text-[var(--ln-danger)]'
                      }`}
                    >
                      {m.movement_type === 'IN' ? (
                        <ArrowDownRight className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--ln-text-primary)]">{m.product_name}</p>
                      <p className="text-xs text-[var(--ln-text-secondary)] truncate max-w-[200px] mt-0.5">{m.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${
                        m.movement_type === 'IN' ? 'text-[var(--ln-success)]' : 'text-[var(--ln-danger)]'
                      }`}
                    >
                      {m.movement_type === 'IN' ? '+' : '-'}{m.quantity}
                    </p>
                    <p className="text-[10px] text-[var(--ln-text-secondary)] mt-0.5">by {m.created_by_name}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
