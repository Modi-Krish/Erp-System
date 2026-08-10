import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Customer, CustomerType, CustomerStatus, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Link } from 'react-router-dom';
import { Toast } from '../components/common/Toast';
import { Plus, Search, Calendar, Phone, Mail, Building2, Edit2, Eye } from 'lucide-react';

export const Customers: React.FC = () => {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'SALES');

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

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
      const params: any = { page, limit: 10 };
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1B1F] tracking-tight">
            Customer CRM
          </h1>
          <p className="text-xs text-[#49454F] mt-1 font-medium">
            Manage clients, leads, contact details, and follow-up notes
          </p>
        </div>

        {canEdit && (
          <Button
            variant="filled"
            icon={Plus}
            onClick={() => handleOpenModal()}
          >
            Add Customer
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 flex flex-col md:flex-row gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#49454F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, business, mobile or email..."
            className="w-full pl-10 pr-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] focus:bg-[#ECE6F0] text-[#1C1B1F] placeholder-[#49454F]/60 text-xs focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="LEAD">Lead</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="RETAIL">Retail</option>
            <option value="DISTRIBUTOR">Distributor</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1C1B1F]">
            <thead className="bg-[#ECE6F0] border-b border-[#79747E]/20 text-[#49454F] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Customer / Business</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Follow-up</th>
                {canEdit && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#79747E]/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    No customers found matching your criteria.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#E8DEF8]/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-[#1C1B1F]">{c.name}</p>
                      <p className="text-[11px] text-[#49454F] flex items-center mt-0.5 font-medium">
                        <Building2 className="w-3 h-3 mr-1 text-[#49454F]" />
                        {c.business_name}
                      </p>
                      {c.gst_number && (
                        <p className="text-[10px] text-[#6750A4] font-mono mt-0.5 font-bold">
                          GST: {c.gst_number}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 space-y-0.5">
                      <p className="flex items-center text-[#1C1B1F] font-medium">
                        <Phone className="w-3 h-3 mr-1.5 text-[#49454F]" />
                        {c.mobile}
                      </p>
                      <p className="flex items-center text-[#49454F] text-[11px]">
                        <Mail className="w-3 h-3 mr-1.5 text-[#49454F]" />
                        {c.email}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <Badge variant={c.customer_type === 'DISTRIBUTOR' ? 'tertiary' : c.customer_type === 'WHOLESALE' ? 'primary' : 'secondary'}>
                        {c.customer_type}
                      </Badge>
                    </td>

                    <td className="px-6 py-4">
                      <Badge variant={c.status === 'ACTIVE' ? 'emerald' : c.status === 'LEAD' ? 'amber' : 'rose'}>
                        {c.status}
                      </Badge>
                    </td>

                    <td className="px-6 py-4">
                      {c.follow_up_date ? (
                        <div className="flex items-center space-x-1.5 text-[#B06000] font-bold">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{new Date(c.follow_up_date).toLocaleDateString()}</span>
                        </div>
                      ) : (
                        <span className="text-[#49454F]">-</span>
                      )}
                    </td>

                    {canEdit && (
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenModal(c)}
                          className="p-2 rounded-full bg-[#E8DEF8] text-[#1D192B] hover:bg-[#6750A4]/20 active:scale-95 transition-all inline-block"
                          title="Edit Customer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          to={`/customers/${c.id}`}
                          className="p-2 rounded-full bg-[#E8DEF8] text-[#1D192B] hover:bg-[#6750A4]/20 active:scale-95 transition-all inline-block"
                          title="View Profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination pagination={pagination} onPageChange={(p) => fetchCustomers(p)} />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
      >
        {formError && (
          <div className="p-3 rounded-2xl bg-[#FCE8E6] border border-[#EA4335]/30 text-[#C5221F] text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Customer Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Business Name *</label>
              <input
                type="text"
                required
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Mobile Number *</label>
              <input
                type="text"
                required
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Customer Type *</label>
              <select
                value={formData.customer_type}
                onChange={(e) => setFormData({ ...formData, customer_type: e.target.value as CustomerType })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              >
                <option value="WHOLESALE">Wholesale</option>
                <option value="RETAIL">Retail</option>
                <option value="DISTRIBUTOR">Distributor</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Status *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as CustomerStatus })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              >
                <option value="ACTIVE">Active</option>
                <option value="LEAD">Lead</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">GST Number (Optional)</label>
              <input
                type="text"
                value={formData.gst_number}
                onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
                placeholder="22AAAAA0000A1Z5"
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Address *</label>
            <textarea
              required
              rows={2}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Follow-up Date (Optional)</label>
              <input
                type="date"
                value={formData.follow_up_date}
                onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">CRM Notes (Optional)</label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Key client preferences, deal status..."
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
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
