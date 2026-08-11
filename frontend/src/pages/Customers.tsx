import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Customer, CustomerType, CustomerStatus, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Toast } from '../components/common/Toast';
import { Plus, Search, Calendar, Phone, Mail, Building2, Edit2, Eye, MoreHorizontal, Filter } from 'lucide-react';

export const Customers: React.FC = () => {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'SALES');

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  // Filters
  const [search, setSearch] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get('search') || '';
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    business_name: '',
    gst_number: '',
    customer_type: 'WHOLESALE' as CustomerType,
    address: '',
    status: 'ACTIVE' as CustomerStatus,
    follow_up_date: '',
    notes: '',
  });

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchCustomers = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 12 }; // Changed limit to 12 for grid layout
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.customer_type = typeFilter;

      const res = await api.get('/customers', { params });
      if (res.data.success) {
        setCustomers(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch {
      setToast({ type: 'error', message: 'Failed to fetch customers' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if we navigated here with a request to open the add modal
    if (location.state?.openAddModal && canEdit) {
      handleOpenModal();
      // Clear the state so it doesn't reopen on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }

    // Check if we navigated here with a search param
    const params = new URLSearchParams(location.search);
    const querySearch = params.get('search');
    if (querySearch !== null && querySearch !== search) {
      setSearch(querySearch);
    }
  }, [location.state, location.search, canEdit, navigate]);

  useEffect(() => {
    const timer = setTimeout(() => fetchCustomers(1), 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter, typeFilter]);

  const handleOpenModal = (customer?: Customer) => {
    setFormError(null);
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        mobile: customer.mobile,
        email: customer.email || '',
        business_name: customer.business_name,
        gst_number: customer.gst_number || '',
        customer_type: customer.customer_type,
        address: customer.address,
        status: customer.status,
        follow_up_date: customer.follow_up_date ? customer.follow_up_date.slice(0, 10) : '',
        notes: customer.notes || '',
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        mobile: '',
        email: '',
        business_name: '',
        gst_number: '',
        customer_type: 'WHOLESALE',
        address: '',
        status: 'ACTIVE',
        follow_up_date: '',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, formData);
        setToast({ type: 'success', message: 'Customer updated successfully' });
      } else {
        await api.post('/customers', formData);
        setToast({ type: 'success', message: 'Customer created successfully' });
      }
      setIsModalOpen(false);
      fetchCustomers(pagination.page);
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Operation failed');
    }
  };

  // Map backend status to LeadNest style badge variants
  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'new-lead'; // Green
      case 'LEAD': return 'returning'; // Blue
      case 'INACTIVE': return 'rose'; // Red
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-[300px]">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-[var(--ln-text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-[var(--ln-border)] rounded-full text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] transition-all shadow-sm h-10"
          />
        </div>

        <Button variant="outlined" icon={Filter} onClick={() => setShowFilters(!showFilters)}>
          Filters
        </Button>
        
        {canEdit && (
          <Button variant="filled" icon={Plus} onClick={() => handleOpenModal()}>
            Add customer
          </Button>
        )}
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 animate-fadeIn pt-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="LEAD">Lead</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm"
          >
            <option value="">All Types</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="RETAIL">Retail</option>
            <option value="DISTRIBUTOR">Distributor</option>
          </select>
        </div>
      )}

      {/* Customer Cards Grid (Inspired by LeadNest Kanban cards) */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[var(--ln-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : customers.length === 0 ? (
        <div className="ln-card p-12 text-center text-[var(--ln-text-secondary)]">
          No customers found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {customers.map((c) => (
            <div 
              key={c.id} 
              className="ln-card-interactive p-5 flex flex-col group relative cursor-pointer"
              onClick={() => navigate(`/customers/${c.id}`)}
            >
              
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <Badge variant={getBadgeVariant(c.status)}>{c.status}</Badge>
                {canEdit && (
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleOpenModal(c); }} 
                      className="p-1 text-[var(--ln-text-secondary)] hover:bg-gray-100 rounded" 
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1 text-[var(--ln-text-secondary)] hover:bg-gray-100 rounded" title="View Profile">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {!canEdit && (
                  <button className="p-1 text-[var(--ln-text-secondary)] hover:bg-gray-100 rounded" title="View Profile">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Card Body */}
              <div className="flex-1">
                <h3 className="font-bold text-base text-[var(--ln-text-primary)] mb-1 leading-tight line-clamp-1">
                  {c.business_name}
                </h3>
                <p className="text-xs text-[var(--ln-text-secondary)] line-clamp-2 mb-4 h-8">
                  {c.customer_type} • {c.notes || 'No description provided.'}
                </p>

                <div className="flex items-center space-x-2 bg-gray-50 rounded-lg p-2 mb-4 border border-gray-100">
                  <div className="w-7 h-7 rounded-full bg-[var(--ln-info-bg)] text-[var(--ln-info)] flex items-center justify-center text-xs font-bold shrink-0">
                    {c.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--ln-text-primary)] truncate">{c.name}</p>
                    <p className="text-[10px] text-[var(--ln-text-secondary)] truncate">{c.mobile}</p>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-[var(--ln-border)] text-xs font-medium text-[var(--ln-text-secondary)] mt-auto">
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {c.follow_up_date 
                      ? new Date(c.follow_up_date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
                      : 'No follow-up'}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Badge variant={c.customer_type === 'DISTRIBUTOR' ? 'tertiary' : 'slate'} size="sm">
                    {c.customer_type.substring(0, 3)}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-[var(--ln-border)] p-4">
        <Pagination pagination={pagination} onPageChange={(p) => fetchCustomers(p)} />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
      >
        {formError && (
          <div className="p-3 rounded-lg bg-[var(--ln-danger-bg)] border border-[var(--ln-danger)]/30 text-[var(--ln-danger)] text-sm font-medium mb-4">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Business Name *</label>
              <input
                type="text"
                required
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Mobile Number *</label>
              <input
                type="text"
                required
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Customer Type *</label>
              <select
                value={formData.customer_type}
                onChange={(e) => setFormData({ ...formData, customer_type: e.target.value as CustomerType })}
                className="w-full px-3 py-2 ln-input text-sm"
              >
                <option value="WHOLESALE">Wholesale</option>
                <option value="RETAIL">Retail</option>
                <option value="DISTRIBUTOR">Distributor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Status *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as CustomerStatus })}
                className="w-full px-3 py-2 ln-input text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="LEAD">Lead</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">GST (Optional)</label>
              <input
                type="text"
                value={formData.gst_number}
                onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Address *</label>
            <textarea
              required
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 ln-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Follow-up Date</label>
              <input
                type="date"
                value={formData.follow_up_date}
                onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">CRM Notes</label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3 mt-6 border-t border-[var(--ln-border)]">
            <Button type="button" variant="text" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="filled">
              Save Customer
            </Button>
          </div>
        </form>
      </Modal>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};
