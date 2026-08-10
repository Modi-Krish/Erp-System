import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Challan, Customer, Product, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Toast } from '../components/common/Toast';
import { Link } from 'react-router-dom';
import { Plus, Search, Eye, Trash2, Save, X, FileText, CheckCircle2, XCircle, ShoppingCart } from 'lucide-react';

interface ChallanItemInput {
  product_id: string;
  quantity: number;
}

export const Challans: React.FC = () => {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'SALES');

  const [challans, setChallans] = useState<Challan[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedChallan, setSelectedChallan] = useState<Challan | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [itemRows, setItemRows] = useState<ChallanItemInput[]>([]);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchChallans = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/challans', { params });
      if (res.data.success) {
        setChallans(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch {
      setToast({ type: 'error', message: 'Failed to fetch sales challans' });
    } finally {
      setLoading(false);
    }
  };

  const fetchDependencies = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers', { params: { limit: 100 } }),
        api.get('/products', { params: { limit: 100 } }),
      ]);
      if (custRes.data.success) setCustomers(custRes.data.data);
      if (prodRes.data.success) setProducts(prodRes.data.data);
    } catch {}
  };

  useEffect(() => {
    fetchDependencies();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchChallans(1), 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleOpenCreateModal = () => {
    setFormError(null);
    setSelectedCustomerId(customers.length > 0 ? customers[0].id : '');
    setItemRows(products.length > 0 ? [{ product_id: products[0].id, quantity: 1 }] : []);
    setIsCreateModalOpen(true);
  };

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    setItemRows([...itemRows, { product_id: products[0].id, quantity: 1 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (itemRows.length <= 1) return;
    const updated = itemRows.filter((_, i) => i !== index);
    setItemRows(updated);
  };

  const handleItemChange = (index: number, field: 'product_id' | 'quantity', value: any) => {
    const updated = [...itemRows];
    updated[index] = { ...updated[index], [field]: value };
    setItemRows(updated);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedCustomerId) {
      setFormError('Please select a customer');
      return;
    }

    if (itemRows.length === 0) {
      setFormError('Please add at least one product');
      return;
    }

    try {
      await api.post('/challans', {
        customer_id: selectedCustomerId,
        items: itemRows,
      });
      setToast({ type: 'success', message: 'Sales Challan created as DRAFT' });
      setIsCreateModalOpen(false);
      fetchChallans(pagination.page);
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Creation failed');
    }
  };

  const handleViewDetail = async (id: string) => {
    try {
      const res = await api.get(`/challans/${id}`);
      if (res.data.success) {
        setSelectedChallan(res.data.data);
        setIsDetailModalOpen(true);
      }
    } catch {
      setToast({ type: 'error', message: 'Failed to load challan details' });
    }
  };

  const handleConfirmChallan = async (id: string) => {
    setActionLoading(true);
    try {
      await api.post(`/challans/${id}/confirm`);
      setToast({ type: 'success', message: 'Challan CONFIRMED! Inventory reduced.' });
      setIsDetailModalOpen(false);
      fetchChallans(pagination.page);
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || 'Stock confirmation failed';
      setToast({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelChallan = async (id: string) => {
    setActionLoading(true);
    try {
      await api.post(`/challans/${id}/cancel`);
      setToast({ type: 'success', message: 'Challan CANCELLED' });
      setIsDetailModalOpen(false);
      fetchChallans(pagination.page);
    } catch (err: any) {
      setToast({ type: 'error', message: err.response?.data?.error?.message || 'Cancel failed' });
    } finally {
      setActionLoading(false);
    }
  };

  const totalItemQty = itemRows.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1B1F] tracking-tight">
            Sales Challans
          </h1>
          <p className="text-xs text-[#49454F] mt-1 font-medium">
            Create sales documents, manage draft challans, and trigger stock deduction on confirmation
          </p>
        </div>

        {canEdit && (
          <Button variant="filled" icon={Plus} onClick={handleOpenCreateModal}>
            Create Sales Challan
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
            placeholder="Search by challan number, customer, business name..."
            className="w-full pl-10 pr-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] placeholder-[#49454F]/60 text-xs focus:outline-none transition-colors"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Challans Table */}
      <div className="rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1C1B1F]">
            <thead className="bg-[#ECE6F0] border-b border-[#79747E]/20 text-[#49454F] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Challan Number</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Total Qty</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#79747E]/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    Loading sales challans...
                  </td>
                </tr>
              ) : challans.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    No sales challans found.
                  </td>
                </tr>
              ) : (
                challans.map((c) => (
                  <tr key={c.id} className="hover:bg-[#E8DEF8]/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-[#1C1B1F] flex items-center">
                      <FileText className="w-3.5 h-3.5 mr-2 text-[#6750A4]" />
                      {c.challan_number}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-bold text-[#1C1B1F]">{c.customer_name}</p>
                      <p className="text-[11px] text-[#49454F]">{c.customer_business_name}</p>
                    </td>

                    <td className="px-6 py-4 font-bold text-[#1C1B1F]">
                      {c.total_quantity} items
                    </td>

                    <td className="px-6 py-4">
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
                    </td>

                    <td className="px-6 py-4 text-[#49454F]">
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewDetail(c.id)}
                        className="p-2 rounded-full bg-[#E8DEF8] text-[#1D192B] hover:bg-[#6750A4]/20 active:scale-95 transition-all inline-flex items-center space-x-1"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="font-bold text-[11px]">View</span>
                      </button>
                      <Link
                        to={`/challans/${c.id}/print`}
                        target="_blank"
                        className="p-2 rounded-full bg-[#E8DEF8] text-[#1D192B] hover:bg-[#6750A4]/20 active:scale-95 transition-all inline-flex items-center space-x-1"
                        title="Print Invoice"
                      >
                        <span className="font-bold text-[11px]">Print</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination pagination={pagination} onPageChange={(p) => fetchChallans(p)} />
      </div>

      {/* Create Challan Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Sales Challan"
        maxWidth="2xl"
      >
        {formError && (
          <div className="p-3 rounded-2xl bg-[#FCE8E6] border border-[#EA4335]/30 text-[#C5221F] text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Select Customer *</label>
            <select
              required
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.business_name}) — {c.customer_type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#49454F] uppercase tracking-wider">Add Products *</label>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-[#6750A4] hover:text-[#21005D] font-bold text-xs flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item Row</span>
              </button>
            </div>

            {itemRows.map((row, index) => {
              const selectedProd = products.find((p) => p.id === row.product_id);
              const price = selectedProd ? Number(selectedProd.unit_price) : 0;
              const subtotal = price * (row.quantity || 0);

              return (
                <div
                  key={index}
                  className="p-3.5 rounded-2xl bg-[#E7E0EC]/60 border border-[#79747E]/20 flex flex-col sm:flex-row items-center gap-3"
                >
                  <div className="flex-1 w-full">
                    <select
                      value={row.product_id}
                      onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                      className="w-full px-3 py-2 rounded-t-lg rounded-b-none bg-[#ECE6F0] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku}) — ₹{Number(p.unit_price).toLocaleString()} | Stock: {p.current_stock}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-24">
                    <input
                      type="number"
                      min="1"
                      required
                      value={row.quantity}
                      onChange={(e) =>
                        handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)
                      }
                      className="w-full px-3 py-2 rounded-t-lg rounded-b-none bg-[#ECE6F0] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs text-center focus:outline-none font-bold"
                    />
                  </div>

                  <div className="w-28 text-right font-extrabold text-[#1C1B1F] text-xs">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(index)}
                    disabled={itemRows.length <= 1}
                    className="p-1.5 rounded-full text-[#49454F] hover:bg-[#FCE8E6] hover:text-[#C5221F] disabled:opacity-30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-2xl bg-[#E8DEF8] border border-[#79747E]/10 flex items-center justify-between text-xs">
            <span className="font-bold text-[#1D192B]">Total Quantity:</span>
            <span className="text-base font-extrabold text-[#6750A4]">{totalItemQty} items</span>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <Button type="button" variant="text" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="filled">
              Save as Draft
            </Button>
          </div>
        </form>
      </Modal>

      {/* Challan Details & Confirmation Modal */}
      {selectedChallan && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Challan ${selectedChallan.challan_number}`}
          maxWidth="2xl"
        >
          <div className="space-y-6 text-xs">
            {/* Top Details Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#F3EDF7] border border-[#79747E]/20">
              <div>
                <p className="text-[#49454F] font-bold uppercase text-[10px]">Customer</p>
                <p className="font-bold text-[#1C1B1F] mt-0.5">{selectedChallan.customer_name}</p>
                <p className="text-[11px] text-[#49454F]">{selectedChallan.customer_business_name}</p>
              </div>

              <div>
                <p className="text-[#49454F] font-bold uppercase text-[10px]">Status</p>
                <div className="mt-1">
                  <Badge
                    variant={
                      selectedChallan.status === 'CONFIRMED'
                        ? 'emerald'
                        : selectedChallan.status === 'DRAFT'
                        ? 'amber'
                        : 'rose'
                    }
                  >
                    {selectedChallan.status}
                  </Badge>
                </div>
              </div>

              <div>
                <p className="text-[#49454F] font-bold uppercase text-[10px]">Created By</p>
                <p className="font-bold text-[#1C1B1F] mt-0.5">{selectedChallan.created_by_name}</p>
              </div>

              <div>
                <p className="text-[#49454F] font-bold uppercase text-[10px]">Created Date</p>
                <p className="font-bold text-[#1C1B1F] mt-0.5">
                  {new Date(selectedChallan.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Product Snapshots Table */}
            <div>
              <h4 className="font-bold text-[#1C1B1F] mb-2 flex items-center space-x-1.5">
                <ShoppingCart className="w-4 h-4 text-[#6750A4]" />
                <span>Frozen Product Snapshots</span>
              </h4>

              <div className="border border-[#79747E]/20 rounded-2xl overflow-hidden bg-[#FFFBFE]">
                <table className="w-full text-left text-xs text-[#1C1B1F]">
                  <thead className="bg-[#ECE6F0] border-b border-[#79747E]/20 text-[#49454F] font-bold uppercase">
                    <tr>
                      <th className="p-3">Product (Snapshot)</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Price (Frozen)</th>
                      <th className="p-3">Quantity</th>
                      <th className="p-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#79747E]/10">
                    {selectedChallan.items?.map((item) => {
                      const price = Number(item.unit_price_snapshot);
                      const sub = price * item.quantity;
                      return (
                        <tr key={item.id}>
                          <td className="p-3 font-bold text-[#1C1B1F]">
                            {item.product_name_snapshot}
                          </td>
                          <td className="p-3 font-mono text-[#49454F]">{item.sku_snapshot}</td>
                          <td className="p-3 font-bold text-[#1C1B1F]">
                            ₹{price.toLocaleString('en-IN')}
                          </td>
                          <td className="p-3 font-extrabold text-[#6750A4]">{item.quantity}</td>
                          <td className="p-3 text-right font-extrabold text-[#1C1B1F]">
                            ₹{sub.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Actions Bar */}
            <div className="pt-4 border-t border-[#79747E]/20 flex items-center justify-between">
              <span className="text-xs font-medium text-[#49454F]">
                {selectedChallan.status === 'CONFIRMED'
                  ? '✓ Inventory reduced on confirmation'
                  : selectedChallan.status === 'DRAFT'
                  ? '⚠️ Draft does not affect inventory until confirmed'
                  : '❌ Cancelled challan'}
              </span>

              <div className="flex items-center space-x-3">
                {canEdit && selectedChallan.status === 'DRAFT' && (
                  <>
                    <Button
                      type="button"
                      variant="outlined"
                      disabled={actionLoading}
                      onClick={() => handleCancelChallan(selectedChallan.id)}
                      className="!border-[#C5221F] !text-[#C5221F] hover:!bg-[#FCE8E6]"
                    >
                      Cancel Challan
                    </Button>

                    <Button
                      type="button"
                      variant="filled"
                      disabled={actionLoading}
                      onClick={() => handleConfirmChallan(selectedChallan.id)}
                      icon={CheckCircle2}
                      className="!bg-[#137333] hover:!bg-[#137333]/90"
                    >
                      {actionLoading ? 'Processing...' : 'Confirm Challan'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};
