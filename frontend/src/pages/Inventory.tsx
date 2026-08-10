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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1B1F] tracking-tight">
            Inventory & Stock Movements
          </h1>
          <p className="text-xs text-[#49454F] mt-1 font-medium">
            Complete audit trail of all Stock IN and Stock OUT operations
          </p>
        </div>

        {canEdit && (
          <Button variant="filled" icon={Plus} onClick={handleOpenModal}>
            Record Movement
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
            placeholder="Search by product, SKU, reason, or user..."
            className="w-full pl-10 pr-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] placeholder-[#49454F]/60 text-xs focus:outline-none transition-colors"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
        >
          <option value="">All Movement Types</option>
          <option value="IN">Stock IN (+)</option>
          <option value="OUT">Stock OUT (-)</option>
        </select>
      </div>

      {/* Movement Table */}
      <div className="rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1C1B1F]">
            <thead className="bg-[#ECE6F0] border-b border-[#79747E]/20 text-[#49454F] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Product / SKU</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Reason / Notes</th>
                <th className="px-6 py-4">Recorded By</th>
                <th className="px-6 py-4">Timestamp</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#79747E]/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    Loading stock movements...
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    No stock movements logged yet.
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m.id} className="hover:bg-[#E8DEF8]/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-[#1C1B1F]">{m.product_name}</p>
                      <p className="text-[11px] text-[#49454F] font-mono mt-0.5">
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
                        m.movement_type === 'IN' ? 'text-[#137333]' : 'text-[#C5221F]'
                      }`}
                    >
                      {m.movement_type === 'IN' ? '+' : '-'}{m.quantity}
                    </td>

                    <td className="px-6 py-4 max-w-xs truncate text-[#1C1B1F] font-medium">
                      {m.reason}
                    </td>

                    <td className="px-6 py-4 font-bold text-[#1C1B1F]">
                      {m.created_by_name}
                    </td>

                    <td className="px-6 py-4 text-[#49454F]">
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
          <div className="p-3 rounded-2xl bg-[#FCE8E6] border border-[#EA4335]/30 text-[#C5221F] text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Select Product *</label>
            <select
              required
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
              className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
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
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Movement Type *</label>
              <select
                value={formData.movement_type}
                onChange={(e) => setFormData({ ...formData, movement_type: e.target.value as MovementType })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              >
                <option value="IN">Stock IN (Receive Stock)</option>
                <option value="OUT">Stock OUT (Issue Stock)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Reason / Reference *</label>
            <input
              type="text"
              required
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="e.g., Supplier PO #104, Stock Audit Adjustment..."
              className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3">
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
