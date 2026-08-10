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

  if (loading) {
    return <div className="p-8 text-center text-[#49454F]">Loading customer profile...</div>;
  }

  if (!customer) {
    return <div className="p-8 text-center text-[#EA4335]">Customer not found</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link to="/customers" className="p-2 rounded-full hover:bg-[#E8DEF8] transition-colors text-[#49454F]">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1B1F] tracking-tight flex items-center">
            {customer.name}
            <Badge variant={customer.status === 'ACTIVE' ? 'emerald' : customer.status === 'LEAD' ? 'amber' : 'rose'} className="ml-3">
              {customer.status}
            </Badge>
          </h1>
          <p className="text-xs text-[#49454F] mt-1 font-medium flex items-center">
            <Building2 className="w-3.5 h-3.5 mr-1.5" />
            {customer.business_name} • {customer.customer_type}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 shadow-sm space-y-4">
            <h3 className="font-bold text-[#1C1B1F] text-sm uppercase tracking-wider mb-2">Contact Information</h3>
            
            <div className="flex items-center text-sm text-[#49454F]">
              <Phone className="w-4 h-4 mr-3 text-[#6750A4]" />
              {customer.mobile}
            </div>
            
            <div className="flex items-center text-sm text-[#49454F]">
              <Mail className="w-4 h-4 mr-3 text-[#6750A4]" />
              {customer.email || 'No email provided'}
            </div>
            
            <div className="flex items-start text-sm text-[#49454F]">
              <FileText className="w-4 h-4 mr-3 text-[#6750A4] mt-0.5" />
              <div>
                <p className="font-medium text-[#1C1B1F]">Address</p>
                <p className="mt-0.5 leading-relaxed">{customer.address}</p>
              </div>
            </div>

            {customer.gst_number && (
              <div className="pt-2 border-t border-[#79747E]/20">
                <p className="text-[10px] uppercase font-bold text-[#49454F]">GST Number</p>
                <p className="font-mono text-sm text-[#1C1B1F] mt-0.5">{customer.gst_number}</p>
              </div>
            )}
            
            {customer.follow_up_date && (
              <div className="pt-2 border-t border-[#79747E]/20">
                <p className="text-[10px] uppercase font-bold text-[#49454F]">Next Follow-up</p>
                <p className="flex items-center text-sm font-bold text-[#B06000] mt-0.5">
                  <Calendar className="w-4 h-4 mr-1.5" />
                  {new Date(customer.follow_up_date).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>

          {/* Notes Section */}
          <div className="p-6 rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 shadow-sm flex flex-col">
            <h3 className="font-bold text-[#1C1B1F] text-sm uppercase tracking-wider mb-3">CRM Notes</h3>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add follow-up notes, preferences, or deal status here..."
              disabled={!canEdit}
              className="w-full p-3 rounded-xl bg-[#E7E0EC] border-none focus:ring-2 focus:ring-[#6750A4] text-sm text-[#1C1B1F] resize-none mb-3"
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
          <div className="p-6 rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 shadow-sm h-full">
            <h3 className="font-bold text-[#1C1B1F] text-sm uppercase tracking-wider mb-4">Sales History</h3>
            
            {challans.length === 0 ? (
              <div className="text-center py-12 text-[#49454F] bg-[#E8DEF8]/30 rounded-2xl border border-dashed border-[#79747E]/30">
                <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium">No sales challans found for this customer.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {challans.map(challan => (
                  <div key={challan.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[#ECE6F0] rounded-xl hover:bg-[#E8DEF8] transition-colors">
                    <div>
                      <Link to="/challans" className="font-bold text-[#6750A4] hover:underline text-sm flex items-center">
                        <FileText className="w-4 h-4 mr-1.5" />
                        {challan.challan_number}
                      </Link>
                      <p className="text-xs text-[#49454F] mt-1">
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
                        className="text-xs font-bold text-[#6750A4] bg-[#E8DEF8] px-3 py-1.5 rounded-full hover:bg-[#6750A4] hover:text-white transition-colors"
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
