import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Product, PaginationInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Pagination } from '../components/common/Pagination';
import { Toast } from '../components/common/Toast';
import { Plus, Search, Package, MapPin, AlertTriangle, Edit2, Tag } from 'lucide-react';

export const Products: React.FC = () => {
  const { hasRole } = useAuth();
  const canEdit = hasRole('ADMIN', 'WAREHOUSE');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    unit_price: 0,
    current_stock: 0,
    minimum_stock: 5,
    warehouse_location: '',
  });

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (stockStatusFilter) params.stockStatus = stockStatusFilter;

      const res = await api.get('/products', { params });
      if (res.data.success) {
        setProducts(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch {
      setToast({ type: 'error', message: 'Failed to fetch products' });
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories');
      if (res.data.success) setCategories(res.data.data);
    } catch {}
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchProducts(1), 300);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, stockStatusFilter]);

  const handleOpenModal = (product?: Product) => {
    setFormError(null);
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        sku: product.sku,
        category: product.category,
        unit_price: Number(product.unit_price),
        current_stock: product.current_stock,
        minimum_stock: product.minimum_stock,
        warehouse_location: product.warehouse_location,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        sku: '',
        category: 'Electronics',
        unit_price: 0,
        current_stock: 0,
        minimum_stock: 5,
        warehouse_location: 'Rack A1',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData);
        setToast({ type: 'success', message: 'Product updated successfully' });
      } else {
        await api.post('/products', formData);
        setToast({ type: 'success', message: 'Product created successfully' });
      }
      setIsModalOpen(false);
      fetchProducts(pagination.page);
      fetchCategories();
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
              placeholder="Search by product name, SKU or category..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm transition-all"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={stockStatusFilter}
            onChange={(e) => setStockStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[var(--ln-border)] rounded-lg text-sm text-[var(--ln-text-primary)] focus:outline-none focus:border-[var(--ln-accent)] shadow-sm"
          >
            <option value="">All Stock Statuses</option>
            <option value="available">Available</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>

        {canEdit && (
          <Button variant="filled" icon={Plus} onClick={() => handleOpenModal()}>
            Add Product
          </Button>
        )}
      </div>

      {/* Product Table (Clean List Style) */}
      <div className="ln-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--ln-text-primary)]">
            <thead className="bg-gray-50/50 border-b border-[var(--ln-border)] text-xs text-[var(--ln-text-secondary)] uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock Level</th>
                <th className="px-6 py-4">Location</th>
                {canEdit && <th className="px-6 py-4 text-right">Actions</th>}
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
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[var(--ln-text-secondary)]">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const isLowStock = p.current_stock <= p.minimum_stock;
                  const isOutOfStock = p.current_stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-start">
                          <div className="p-2 rounded-lg bg-[var(--ln-info-bg)] text-[var(--ln-info)] mr-3 mt-0.5">
                            <Package className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--ln-text-primary)]">{p.name}</p>
                            <p className="text-xs text-[var(--ln-text-secondary)] font-mono mt-0.5">SKU: {p.sku}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <Badge variant="primary" size="sm" className="font-medium">
                          {p.category}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 font-semibold text-[var(--ln-text-primary)]">
                        ₹{Number(p.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`font-bold ${
                              isOutOfStock ? 'text-[var(--ln-danger)]' : isLowStock ? 'text-[var(--ln-warning)]' : 'text-[var(--ln-success)]'
                            }`}
                          >
                            {p.current_stock}
                          </span>
                          <span className="text-xs text-[var(--ln-text-secondary)]">
                            / {p.minimum_stock} min
                          </span>
                          {isLowStock && (
                            <AlertTriangle className={`w-4 h-4 ${isOutOfStock ? 'text-[var(--ln-danger)]' : 'text-[var(--ln-warning)]'}`} />
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[var(--ln-text-secondary)]">
                        <div className="flex items-center text-sm">
                          <MapPin className="w-3.5 h-3.5 mr-1.5" />
                          {p.warehouse_location}
                        </div>
                      </td>

                      {canEdit && (
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleOpenModal(p)}
                            className="p-2 rounded-md text-[var(--ln-text-secondary)] hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-all"
                            title="Edit Product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-[var(--ln-border)] bg-gray-50/30">
          <Pagination pagination={pagination} onPageChange={(p) => fetchProducts(p)} />
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      >
        {formError && (
          <div className="p-3 rounded-lg bg-[var(--ln-danger-bg)] border border-[var(--ln-danger)]/30 text-[var(--ln-danger)] text-sm mb-4">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">SKU / Code *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="SKU-1001"
                className="w-full px-3 py-2 ln-input text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Category *</label>
              <input
                type="text"
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Electronics..."
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Unit Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Initial Stock *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.current_stock}
                onChange={(e) => setFormData({ ...formData, current_stock: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Min Alert *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.minimum_stock}
                onChange={(e) => setFormData({ ...formData, minimum_stock: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ln-text-primary)] mb-1">Location *</label>
              <input
                type="text"
                required
                value={formData.warehouse_location}
                onChange={(e) => setFormData({ ...formData, warehouse_location: e.target.value })}
                placeholder="Rack A-12"
                className="w-full px-3 py-2 ln-input text-sm"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3 mt-6 border-t border-[var(--ln-border)]">
            <Button type="button" variant="text" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="filled">
              Save Product
            </Button>
          </div>
        </form>
      </Modal>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};
