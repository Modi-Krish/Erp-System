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
import { Plus, Search, Eye, Trash2, FileText, CheckCircle2, ShoppingCart } from 'lucide-react';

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
          <h1 className="text-2xl font-extrabold text-[var(--ln-text-primary)] tracking-tight">
            Sales Challans
          </h1>
          <p className="text-sm text-[var(--ln-text-secondary)] mt-1">
            Create sales documents, manage drafts, and trigger stock deduction
          </p>
        </div>

        {canEdit && (
          <Button variant="filled" icon={Plus} onClick={handleOpenCreateModal}>
            Create Challan
          </Button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--ln-text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by challan number, customer..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm transition-all"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Challans Table */}
      <div className="ln-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--ln-text-primary)]">
            <thead className="bg-gray-50/50 border-b border-[var(--ln-border)] text-xs text-[var(--ln-text-secondary)] uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Challan Number</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Total Qty</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--ln-border)]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[var(--ln-text-secondary)]">
                    <div className="flex justify-center">
                      <div className="w-6 h-6 border-2 border-[var(--ln-accent)] border-t-transparent rounded-full animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : challans.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[var(--ln-text-secondary)]">
                    No sales challans found.
                  </td>
                </tr>
              ) : (
                challans.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <Link to="#" onClick={(e) => { e.preventDefault(); handleViewDetail(c.id); }} className="font-semibold text-[var(--ln-accent)] hover:underline flex items-center">
                        <FileText className="w-4 h-4 mr-1.5" />
                        {c.challan_number}
                      </Link>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-[var(--ln-text-primary)]">{c.customer_name}</p>
                      <p className="text-xs text-[var(--ln-text-secondary)] mt-0.5">{c.customer_business_name}</p>
                    </td>

                    <td className="px-6 py-4 font-semibold">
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

                    <td className="px-6 py-4 text-[var(--ln-text-secondary)]">
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewDetail(c.id)}
                        className="p-2 rounded-md text-[var(--ln-text-secondary)] hover:bg-gray-100 transition-all inline-flex items-center space-x-1"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                        <span className="font-medium text-xs">View</span>
                      </button>
                      <Link
                        to={`/challans/${c.id}/print`}
                        target="_blank"
                        className="p-2 rounded-md text-[var(--ln-text-secondary)] hover:bg-gray-100 transition-all inline-flex items-center space-x-1"
                        title="Print Invoice"
                      >
                        <span className="font-medium text-xs">Print</span>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-[var(--ln-border)] bg-gray-50/30">
          <Pagination pagination={pagination} onPageChange={(p) => fetchChallans(p)} />
        </div>
      </div>

      {/* Create Challan Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Sales Challan"
        maxWidth="2xl"
      >
        {formError && (
          <div className="p-3 rounded-lg bg-[var(--ln-danger-bg)] border border-[var(--ln-danger)]/30 text-[var(--ln-danger)] text-sm mb-4">
            {formError}
          </div>
        )}

        <form onSubmit={handleCreateSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Select Customer *</label>
            <select
              required
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-3 py-2 ln-input text-sm"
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
              <label className="text-sm font-medium text-[var(--ln-text-primary)]">Add Products *</label>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-[var(--ln-accent)] hover:text-[var(--ln-accent-hover)] font-semibold text-xs flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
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
                  className="p-3 rounded-xl bg-gray-50 border border-[var(--ln-border)] flex flex-col sm:flex-row items-center gap-3"
                >
                  <div className="flex-1 w-full">
                    <select
                      value={row.product_id}
                      onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                      className="w-full px-3 py-2 ln-input text-sm"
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
                      className="w-full px-3 py-2 ln-input text-sm text-center font-semibold"
                    />
                  </div>

                  <div className="w-28 text-right font-bold text-[var(--ln-text-primary)] text-sm">
                    ₹{subtotal.toLocaleString('en-IN')}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(index)}
                    disabled={itemRows.length <= 1}
                    className="p-1.5 rounded-lg text-[var(--ln-text-secondary)] hover:bg-[var(--ln-danger-bg)] hover:text-[var(--ln-danger)] disabled:opacity-30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-[var(--ln-accent-light)] border border-[var(--ln-border)] flex items-center justify-between text-sm">
            <span className="font-semibold text-[var(--ln-text-primary)]">Total Quantity:</span>
            <span className="text-base font-bold text-[var(--ln-accent)]">{totalItemQty} items</span>
          </div>

          <div className="pt-4 flex justify-end space-x-3 mt-6 border-t border-[var(--ln-border)]">
            <Button type="button" variant="text" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="filled">
              Save as Draft
            </Button>
          </div>
        </form>
      </Modal>

      {/* Challan Details Modal */}
      {selectedChallan && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Challan ${selectedChallan.challan_number}`}
          maxWidth="2xl"
        >
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-gray-50 border border-[var(--ln-border)]">
              <div>
                <p className="text-[var(--ln-text-secondary)] font-semibold uppercase text-[10px]">Customer</p>
                <p className="font-semibold text-[var(--ln-text-primary)] mt-0.5">{selectedChallan.customer_name}</p>
                <p className="text-[11px] text-[var(--ln-text-secondary)]">{selectedChallan.customer_business_name}</p>
              </div>
              <div>
                <p className="text-[var(--ln-text-secondary)] font-semibold uppercase text-[10px]">Status</p>
                <div className="mt-1">
                  <Badge variant={selectedChallan.status === 'CONFIRMED' ? 'emerald' : selectedChallan.status === 'DRAFT' ? 'amber' : 'rose'}>
                    {selectedChallan.status}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-[var(--ln-text-secondary)] font-semibold uppercase text-[10px]">Created By</p>
                <p className="font-semibold text-[var(--ln-text-primary)] mt-0.5">{selectedChallan.created_by_name}</p>
              </div>
              <div>
                <p className="text-[var(--ln-text-secondary)] font-semibold uppercase text-[10px]">Created Date</p>
                <p className="font-semibold text-[var(--ln-text-primary)] mt-0.5">
                  {new Date(selectedChallan.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--ln-text-primary)] mb-3 flex items-center space-x-2 text-sm">
                <ShoppingCart className="w-4 h-4 text-[var(--ln-accent)]" />
                <span>Product Snapshots</span>
              </h4>

              <div className="border border-[var(--ln-border)] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left text-sm text-[var(--ln-text-primary)]">
                  <thead className="bg-gray-50/50 border-b border-[var(--ln-border)] text-xs text-[var(--ln-text-secondary)] uppercase font-semibold">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Quantity</th>
                      <th className="p-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ln-border)]">
                    {selectedChallan.items?.map((item) => {
                      const price = Number(item.unit_price_snapshot);
                      const sub = price * item.quantity;
                      return (
                        <tr key={item.id}>
                          <td className="p-3 font-semibold text-[var(--ln-text-primary)]">{item.product_name_snapshot}</td>
                          <td className="p-3 font-mono text-[var(--ln-text-secondary)] text-xs">{item.sku_snapshot}</td>
                          <td className="p-3 font-semibold text-[var(--ln-text-primary)]">₹{price.toLocaleString('en-IN')}</td>
                          <td className="p-3 font-bold text-[var(--ln-accent)]">{item.quantity}</td>
                          <td className="p-3 text-right font-bold text-[var(--ln-text-primary)]">₹{sub.toLocaleString('en-IN')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--ln-border)] flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--ln-text-secondary)]">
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
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="filled"
                      disabled={actionLoading}
                      onClick={() => handleConfirmChallan(selectedChallan.id)}
                      icon={CheckCircle2}
                    >
                      {actionLoading ? 'Processing...' : 'Confirm'}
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
