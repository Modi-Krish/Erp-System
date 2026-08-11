import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { StockMovement, Product, MovementType, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Toast } from '../components/common/Toast';
import { Plus, Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const Inventory: React.FC = () => {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'WAREHOUSE');

  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_id: '',
    quantity: 1,
    movement_type: 'IN' as MovementType,
    reason: '',
  });

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchMovements = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (typeFilter) params.movement_type = typeFilter;

      const res = await api.get('/inventory/movements', { params });
      if (res.data.success) {
        setMovements(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch {
      setToast({ type: 'error', message: 'Failed to fetch stock movements' });
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsForSelect = async () => {
    try {
      const res = await api.get('/products', { params: { limit: 100 } });
      if (res.data.success) setProducts(res.data.data);
    } catch {}
  };

  useEffect(() => {
    fetchProductsForSelect();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchMovements(1), 300);
    return () => clearTimeout(timer);
  }, [search, typeFilter]);

  const handleOpenModal = () => {
    setFormError(null);
    setFormData({
      product_id: products.length > 0 ? products[0].id : '',
      quantity: 1,
      movement_type: 'IN',
      reason: 'Purchase order received',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      await api.post('/inventory/movements', formData);
      setToast({ type: 'success', message: 'Stock movement recorded successfully' });
      setIsModalOpen(false);
      fetchMovements(pagination.page);
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Operation failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 max-w-3xl flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--ln-text-secondary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product, SKU, reason, or user..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm transition-all"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm"
          >
            <option value="">All Types</option>
            <option value="IN">Stock IN (+)</option>
            <option value="OUT">Stock OUT (-)</option>
          </select>
        </div>

        {canEdit && (
          <Button variant="filled" icon={Plus} onClick={handleOpenModal}>
            Record Movement
          </Button>
        )}
      </div>

      {/* Movement Table */}
      <div className="ln-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--ln-text-primary)]">
            <thead className="bg-gray-50/50 border-b border-[var(--ln-border)] text-xs text-[var(--ln-text-secondary)] uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Reason / Notes</th>
                <th className="px-6 py-4">Recorded By</th>
                <th className="px-6 py-4">Timestamp</th>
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
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[var(--ln-text-secondary)]">
                    No stock movements logged yet.
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[var(--ln-text-primary)]">{m.product_name}</p>
                      <p className="text-xs text-[var(--ln-text-secondary)] font-mono mt-0.5">
                        SKU: {m.product_sku}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <Badge variant={m.movement_type === 'IN' ? 'emerald' : 'rose'}>
                        <span className="flex items-center">
                          {m.movement_type === 'IN' ? (
                            <ArrowDownRight className="w-3 h-3 mr-1" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3 mr-1" />
                          )}
                          STOCK {m.movement_type}
                        </span>
                      </Badge>
                    </td>

                    <td
                      className={`px-6 py-4 font-bold ${
                        m.movement_type === 'IN' ? 'text-[var(--ln-success)]' : 'text-[var(--ln-danger)]'
                      }`}
                    >
                      {m.movement_type === 'IN' ? '+' : '-'}{m.quantity}
                    </td>

                    <td className="px-6 py-4 max-w-xs truncate text-[var(--ln-text-secondary)]">
                      {m.reason}
                    </td>

                    <td className="px-6 py-4 font-medium text-[var(--ln-text-primary)]">
                      {m.created_by_name}
                    </td>

                    <td className="px-6 py-4 text-xs text-[var(--ln-text-secondary)]">
                      {new Date(m.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-[var(--ln-border)] bg-gray-50/30">
          <Pagination pagination={pagination} onPageChange={(p) => fetchMovements(p)} />
        </div>
      </div>

      {/* Manual Movement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Stock Movement"
      >
        {formError && (
          <div className="p-3 rounded-lg bg-[var(--ln-danger-bg)] border border-[var(--ln-danger)]/30 text-[var(--ln-danger)] text-sm mb-4">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Select Product *</label>
            <select
              required
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
              className="w-full px-3 py-2 ln-input text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Stock: {p.current_stock}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Movement Type *</label>
              <select
                value={formData.movement_type}
                onChange={(e) => setFormData({ ...formData, movement_type: e.target.value as MovementType })}
                className="w-full px-3 py-2 ln-input text-sm"
              >
                <option value="IN">Stock IN (Receive)</option>
                <option value="OUT">Stock OUT (Issue)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Reason / Reference *</label>
            <input
              type="text"
              required
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="e.g., Supplier PO #104, Stock Audit..."
              className="w-full px-3 py-2 ln-input text-sm"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3 mt-6 border-t border-[var(--ln-border)]">
            <Button type="button" variant="text" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="filled">
              Save Movement
            </Button>
          </div>
        </form>
      </Modal>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};
