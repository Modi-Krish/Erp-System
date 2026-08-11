import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Customer, Challan } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Toast } from '../components/common/Toast';
import { ArrowLeft, Building2, Phone, Mail, Calendar, FileText, Package, CheckCircle2, XCircle, FileClock } from 'lucide-react';

export const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'SALES');

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [custRes, challanRes] = await Promise.all([
          api.get(`/customers/${id}`),
          api.get(`/challans?customer_id=${id}&limit=50`)
        ]);

        if (custRes.data.success) {
          setCustomer(custRes.data.data);
          setNotes(custRes.data.data.notes || '');
        }
        if (challanRes.data.success) {
          setChallans(challanRes.data.data);
        }
      } catch (error) {
        setToast({ type: 'error', message: 'Failed to fetch customer details' });
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  const handleSaveNotes = async () => {
    if (!canEdit || !customer) return;
    try {
      setSavingNotes(true);
      await api.put(`/customers/${id}`, { notes });
      setToast({ type: 'success', message: 'Notes updated successfully' });
      setCustomer({ ...customer, notes });
    } catch {
      setToast({ type: 'error', message: 'Failed to update notes' });
    } finally {
      setSavingNotes(false);
    }
  };

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'new-lead';
      case 'LEAD': return 'returning';
      case 'INACTIVE': return 'rose';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-[var(--ln-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!customer) {
    return <div className="p-8 text-center text-[var(--ln-danger)]">Customer not found</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link to="/customers" className="p-2 rounded-lg hover:bg-white/50 transition-colors text-[var(--ln-text-secondary)]">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[var(--ln-text-primary)] tracking-tight flex items-center">
            {customer.name}
            <Badge variant={getBadgeVariant(customer.status)} className="ml-3">
              {customer.status}
            </Badge>
          </h1>
          <p className="text-sm text-[var(--ln-text-secondary)] mt-1 flex items-center">
            <Building2 className="w-4 h-4 mr-1.5" />
            {customer.business_name} • {customer.customer_type}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="ln-card p-6 space-y-5">
            <h3 className="font-semibold text-[var(--ln-text-primary)] text-sm uppercase tracking-wider">Contact Information</h3>
            
            <div className="flex items-center text-sm text-[var(--ln-text-secondary)]">
              <Phone className="w-4 h-4 mr-3 text-[var(--ln-info)]" />
              {customer.mobile}
            </div>
            
            <div className="flex items-center text-sm text-[var(--ln-text-secondary)]">
              <Mail className="w-4 h-4 mr-3 text-[var(--ln-info)]" />
              {customer.email || 'No email provided'}
            </div>
            
            <div className="flex items-start text-sm text-[var(--ln-text-secondary)]">
              <FileText className="w-4 h-4 mr-3 text-[var(--ln-info)] mt-0.5" />
              <div>
                <p className="font-medium text-[var(--ln-text-primary)]">Address</p>
                <p className="mt-0.5 leading-relaxed">{customer.address}</p>
              </div>
            </div>

            {customer.gst_number && (
              <div className="pt-4 border-t border-[var(--ln-border)]">
                <p className="text-[11px] uppercase font-bold text-[var(--ln-text-secondary)]">GST Number</p>
                <p className="font-mono text-sm text-[var(--ln-text-primary)] mt-1">{customer.gst_number}</p>
              </div>
            )}
            
            {customer.follow_up_date && (
              <div className="pt-4 border-t border-[var(--ln-border)]">
                <p className="text-[11px] uppercase font-bold text-[var(--ln-text-secondary)]">Next Follow-up</p>
                <p className="flex items-center text-sm font-semibold text-[var(--ln-warning)] mt-1">
                  <Calendar className="w-4 h-4 mr-1.5" />
                  {new Date(customer.follow_up_date).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>

          {/* Notes Section */}
          <div className="ln-card p-6 flex flex-col">
            <h3 className="font-semibold text-[var(--ln-text-primary)] text-sm uppercase tracking-wider mb-4">CRM Notes</h3>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add follow-up notes, preferences, or deal status here..."
              disabled={!canEdit}
              className="w-full p-3 rounded-lg bg-gray-50 border border-[var(--ln-border)] focus:border-[var(--ln-accent)] focus:ring-1 focus:ring-[var(--ln-accent)] text-sm text-[var(--ln-text-primary)] resize-none mb-4 outline-none transition-all"
            />
            {canEdit && (
              <div className="flex justify-end">
                <Button variant="filled" onClick={handleSaveNotes} disabled={savingNotes}>
                  {savingNotes ? 'Saving...' : 'Save Notes'}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Challans */}
        <div className="lg:col-span-2">
          <div className="ln-card p-6 h-full flex flex-col">
            <h3 className="font-semibold text-[var(--ln-text-primary)] text-sm uppercase tracking-wider mb-4">Sales History</h3>
            
            {challans.length === 0 ? (
              <div className="text-center py-12 flex-1 flex flex-col justify-center text-[var(--ln-text-secondary)]">
                <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No sales challans found for this customer.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {challans.map(challan => (
                  <div key={challan.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 border border-[var(--ln-border)] rounded-xl hover:bg-white transition-colors">
                    <div>
                      <Link to="/challans" className="font-semibold text-[var(--ln-accent)] hover:underline text-sm flex items-center">
                        <FileText className="w-4 h-4 mr-1.5" />
                        {challan.challan_number}
                      </Link>
                      <p className="text-xs text-[var(--ln-text-secondary)] mt-1">
                        {new Date(challan.created_at).toLocaleDateString()} • {challan.total_quantity} items
                      </p>
                    </div>
                    <div className="mt-3 sm:mt-0 flex items-center space-x-3">
                      {challan.status === 'CONFIRMED' && <Badge variant="emerald">Confirmed</Badge>}
                      {challan.status === 'DRAFT' && <Badge variant="amber">Draft</Badge>}
                      {challan.status === 'CANCELLED' && <Badge variant="rose">Cancelled</Badge>}
                      
                      <Link 
                        to={`/challans/${challan.id}/print`}
                        target="_blank"
                        className="text-xs font-semibold text-[var(--ln-accent)] bg-[var(--ln-accent-light)] px-3 py-1.5 rounded-lg hover:bg-[var(--ln-accent)] hover:text-white transition-colors"
                      >
                        PDF
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};
