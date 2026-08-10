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
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
} from 'lucide-react';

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
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = stats?.kpis;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">
          Operational Dashboard
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time overview of business CRM, products, inventory, and sales challans
        </p>
      </div>

      {/* Low stock warning alert banner if any */}
      {kpis && kpis.lowStockProducts > 0 && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-between">
          <div className="flex items-center space-x-3 text-xs font-semibold">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>
              Low Stock Warning: {kpis.lowStockProducts} product(s) have reached or fallen below minimum stock thresholds.
            </span>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Customers"
          value={kpis?.totalCustomers || 0}
          icon={Users}
          color="indigo"
          subtitle={`${kpis?.activeCustomers || 0} Active`}
        />
        <KPICard
          title="Total Products"
          value={kpis?.totalProducts || 0}
          icon={Package}
          color="emerald"
          subtitle={`${kpis?.totalStockCount || 0} Units in Stock`}
        />
        <KPICard
          title="Low Stock Items"
          value={kpis?.lowStockProducts || 0}
          icon={AlertTriangle}
          color="amber"
          subtitle="Alert Threshold Reached"
        />
        <KPICard
          title="Confirmed Challans"
          value={kpis?.confirmedChallans || 0}
          icon={CheckCircle}
          color="sky"
          subtitle={`${kpis?.draftChallans || 0} Drafts Pending`}
        />
      </div>

      {/* Recent Activities Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Challans */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Recent Sales Challans</span>
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Latest 5</span>
          </div>

          <div className="divide-y divide-slate-800/60">
            {stats?.recentChallans.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No challans recorded yet.</p>
            ) : (
              stats?.recentChallans.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-200">{c.challan_number}</p>
                    <p className="text-slate-400">{c.customer_name} ({c.business_name})</p>
                  </div>
                  <div className="text-right flex items-center space-x-3">
                    <div>
                      <p className="font-semibold text-slate-300">{c.total_quantity} items</p>
                      <p className="text-[10px] text-slate-500">
                        {new Date(c.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        c.status === 'CONFIRMED'
                          ? 'emerald'
                          : c.status === 'DRAFT'
                          ? 'amber'
                          : 'rose'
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
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Recent Stock Movements</span>
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold uppercase">Latest 5</span>
          </div>

          <div className="divide-y divide-slate-800/60">
            {stats?.recentMovements.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No stock movements yet.</p>
            ) : (
              stats?.recentMovements.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-1.5 rounded-lg ${
                        m.movement_type === 'IN'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {m.movement_type === 'IN' ? (
                        <ArrowDownRight className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-200">{m.product_name}</p>
                      <p className="text-slate-400 truncate max-w-[200px]">{m.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-bold ${
                        m.movement_type === 'IN' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {m.movement_type === 'IN' ? '+' : '-'}{m.quantity}
                    </p>
                    <p className="text-[10px] text-slate-500">by {m.created_by_name}</p>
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
