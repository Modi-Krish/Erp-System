import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { StockMovement, Product, MovementType, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Toast } from '../components/common/Toast';
import { Plus, Search, ArrowUpRight, ArrowDownRight, Boxes, History } from 'lucide-react';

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight flex items-center space-x-2">
            <span>Inventory & Stock Movements</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete audit trail of all Stock IN and Stock OUT operations
          </p>
        </div>

        {canEdit && (
          <button
            onClick={handleOpenModal}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 hover:from-indigo-500 hover:to-sky-400 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Record Movement</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product, SKU, reason, or user..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Movement Types</option>
          <option value="IN">Stock IN (+)</option>
          <option value="OUT">Stock OUT (-)</option>
        </select>
      </div>

      {/* Movement Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800/80 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Product / SKU</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Reason / Notes</th>
                <th className="px-6 py-4">Recorded By</th>
                <th className="px-6 py-4">Timestamp</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    Loading stock movements...
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No stock movements logged yet.
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-100">{m.product_name}</p>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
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
                      className={`px-6 py-4 font-extrabold text-sm ${
                        m.movement_type === 'IN' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {m.movement_type === 'IN' ? '+' : '-'}{m.quantity}
                    </td>

                    <td className="px-6 py-4 max-w-xs truncate text-slate-300">
                      {m.reason}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-200">
                      {m.created_by_name}
                    </td>

                    <td className="px-6 py-4 text-slate-400">
                      {new Date(m.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination pagination={pagination} onPageChange={(p) => fetchMovements(p)} />
      </div>

      {/* Manual Movement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Stock Movement"
      >
        {formError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Select Product *</label>
            <select
              required
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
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
              <label className="block font-semibold text-slate-300 mb-1">Movement Type *</label>
              <select
                value={formData.movement_type}
                onChange={(e) => setFormData({ ...formData, movement_type: e.target.value as MovementType })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="IN">Stock IN (Receive Stock)</option>
                <option value="OUT">Stock OUT (Issue Stock)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Reason / Reference *</label>
            <input
              type="text"
              required
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="e.g., Supplier PO #104, Stock Audit Adjustment..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
            >
              Save Movement
            </button>
          </div>
        </form>
      </Modal>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};
