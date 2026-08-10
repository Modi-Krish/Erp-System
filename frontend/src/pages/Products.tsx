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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1C1B1F] tracking-tight">
            Product Catalog & Stock
          </h1>
          <p className="text-xs text-[#49454F] mt-1 font-medium">
            Manage product items, SKU identifiers, prices, and low-stock alert limits
          </p>
        </div>

        {canEdit && (
          <Button
            variant="filled"
            icon={Plus}
            onClick={() => handleOpenModal()}
          >
            Add Product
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
            placeholder="Search by product name, SKU or category..."
            className="w-full pl-10 pr-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] placeholder-[#49454F]/60 text-xs focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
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
            className="px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] text-xs focus:outline-none"
          >
            <option value="">All Stock Statuses</option>
            <option value="available">Available Stock</option>
            <option value="low">Low Stock Alert</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Product Table */}
      <div className="rounded-[24px] bg-[#F3EDF7] border border-[#79747E]/20 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1C1B1F]">
            <thead className="bg-[#ECE6F0] border-b border-[#79747E]/20 text-[#49454F] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Product Name / SKU</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Unit Price</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Location</th>
                {canEdit && <th className="px-6 py-4 text-right">Actions</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#79747E]/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#49454F]">
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const isLowStock = p.current_stock <= p.minimum_stock;
                  const isOutOfStock = p.current_stock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-[#E8DEF8]/40 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-[#1C1B1F] flex items-center">
                          <Package className="w-3.5 h-3.5 mr-1.5 text-[#6750A4]" />
                          {p.name}
                        </p>
                        <p className="text-[11px] text-[#49454F] font-mono mt-0.5">
                          SKU: {p.sku}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <Badge variant="primary">
                          <Tag className="w-3 h-3 mr-1" />
                          {p.category}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 font-extrabold text-[#1C1B1F] text-sm">
                        ₹{Number(p.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`font-extrabold text-sm ${
                              isOutOfStock
                                ? 'text-[#C5221F]'
                                : isLowStock
                                ? 'text-[#B06000]'
                                : 'text-[#137333]'
                            }`}
                          >
                            {p.current_stock}
                          </span>
                          <span className="text-[10px] text-[#49454F]">
                            (Min: {p.minimum_stock})
                          </span>
                          {isLowStock && (
                            <Badge variant={isOutOfStock ? 'rose' : 'amber'}>
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              {isOutOfStock ? 'OUT OF STOCK' : 'LOW STOCK'}
                            </Badge>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[#49454F] flex items-center font-medium">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-[#49454F]" />
                        {p.warehouse_location}
                      </td>

                      {canEdit && (
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleOpenModal(p)}
                            className="p-2 rounded-full bg-[#E8DEF8] text-[#1D192B] hover:bg-[#6750A4]/20 active:scale-95 transition-all"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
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

        <Pagination pagination={pagination} onPageChange={(p) => fetchProducts(p)} />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      >
        {formError && (
          <div className="p-3 rounded-2xl bg-[#FCE8E6] border border-[#EA4335]/30 text-[#C5221F] text-xs font-semibold">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">SKU / Code *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                placeholder="SKU-1001"
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Category *</label>
              <input
                type="text"
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Electronics, Hardware..."
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Unit Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Initial Stock *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.current_stock}
                onChange={(e) => setFormData({ ...formData, current_stock: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Min Stock Alert *</label>
              <input
                type="number"
                min="0"
                required
                value={formData.minimum_stock}
                onChange={(e) => setFormData({ ...formData, minimum_stock: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#49454F] mb-1 uppercase tracking-wider">Warehouse Location *</label>
              <input
                type="text"
                required
                value={formData.warehouse_location}
                onChange={(e) => setFormData({ ...formData, warehouse_location: e.target.value })}
                placeholder="Rack A-12"
                className="w-full px-4 py-3 rounded-t-xl rounded-b-none bg-[#E7E0EC] border-b-2 border-[#79747E] focus:border-[#6750A4] text-[#1C1B1F] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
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
