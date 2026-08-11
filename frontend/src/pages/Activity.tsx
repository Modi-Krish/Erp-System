import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { DashboardStats } from '../types';
import { Activity as ActivityIcon, FileText, TrendingUp, ArrowDownRight, ArrowUpRight, Clock } from 'lucide-react';
import { Badge } from '../components/common/Badge';

export const Activity: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load activity:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivity();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-[var(--ln-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Combine and sort activities
  const challans = (stats?.recentChallans || []).map(c => ({
    ...c,
    activityType: 'CHALLAN',
    timestamp: new Date(c.created_at).getTime()
  }));

  const movements = (stats?.recentMovements || []).map(m => ({
    ...m,
    activityType: 'MOVEMENT',
    timestamp: new Date(m.created_at).getTime()
  }));

  const combinedActivity = [...challans, ...movements].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--ln-text-primary)] tracking-tight flex items-center">
          <ActivityIcon className="w-6 h-6 mr-2 text-[var(--ln-accent)]" />
          Activity Log
        </h1>
        <p className="text-sm text-[var(--ln-text-secondary)] mt-1">
          A unified timeline of all recent actions, sales, and inventory changes.
        </p>
      </div>

      <div className="ln-card p-6">
        {combinedActivity.length === 0 ? (
          <div className="text-center py-12 text-[var(--ln-text-secondary)]">
            <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No recent activity found.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 pb-4">
            {combinedActivity.map((item: any, idx) => {
              const isChallan = item.activityType === 'CHALLAN';
              const date = new Date(item.timestamp);
              
              return (
                <div key={`${item.activityType}-${item.id}-${idx}`} className="relative pl-6">
                  {/* Timeline Dot */}
                  <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${isChallan ? 'bg-[var(--ln-info)]' : item.movement_type === 'IN' ? 'bg-[var(--ln-success)]' : 'bg-[var(--ln-danger)]'}`} />
                  
                  <div className="bg-gray-50/80 border border-[var(--ln-border)] rounded-xl p-4 hover:bg-white transition-colors">
                    <div className="flex items-start justify-between">
                      
                      {/* Icon & Main Text */}
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-lg mt-0.5 ${isChallan ? 'bg-[var(--ln-info-bg)] text-[var(--ln-info)]' : item.movement_type === 'IN' ? 'bg-[var(--ln-success-bg)] text-[var(--ln-success)]' : 'bg-[var(--ln-danger-bg)] text-[var(--ln-danger)]'}`}>
                          {isChallan ? <FileText className="w-4 h-4" /> : item.movement_type === 'IN' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                        </div>
                        
                        <div>
                          {isChallan ? (
                            <>
                              <p className="text-sm text-[var(--ln-text-primary)]">
                                <span className="font-semibold">{item.created_by_name || 'User'}</span> created a new Sales Challan <span className="font-semibold">{item.challan_number}</span> for <span className="font-semibold">{item.customer_name}</span>.
                              </p>
                              <div className="flex items-center space-x-3 mt-2">
                                <Badge variant={item.status === 'CONFIRMED' ? 'emerald' : item.status === 'DRAFT' ? 'amber' : 'rose'} size="sm">
                                  {item.status}
                                </Badge>
                                <span className="text-xs text-[var(--ln-text-secondary)] font-medium">{item.total_quantity} items total</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-sm text-[var(--ln-text-primary)]">
                                <span className="font-semibold">{item.created_by_name || 'User'}</span> recorded a Stock {item.movement_type} of <span className="font-bold">{item.quantity}</span> units for <span className="font-semibold">{item.product_name}</span>.
                              </p>
                              <p className="text-xs text-[var(--ln-text-secondary)] mt-1.5 italic">
                                "{item.reason}"
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Timestamp */}
                      <div className="text-right shrink-0 ml-4">
                        <span className="text-[11px] font-medium text-[var(--ln-text-secondary)] uppercase tracking-wide">
                          {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                        <p className="text-xs text-[var(--ln-text-secondary)] mt-0.5">
                          {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
