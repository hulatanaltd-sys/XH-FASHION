import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Link2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Category, Product, ProductColor } from '../../types';
import { COLOR_PRESETS, SIZE_PRESETS } from '../../lib/constants';
import { computeDiscountPercent, formatTaka, isValidImageUrl } from '../../lib/format';
import { uploadImageToStorage } from '../../lib/storage';
import { getFriendlyFirebaseError } from '../../lib/errors';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';

interface ProductsTabProps {
  products: Product[];
  categories: Category[];
  onChanged: () => Promise<void>;
}

interface ProductFormState {
  name: string;
  category: string;
  price: string;
  oldPrice: string;
  discountPercent: string;
  description: string;
  images: string[];
  sizes: string[];
  colors: ProductColor[];
  stock: string;
  featured: boolean;
  newArrival: boolean;
  onSale: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: '',
  price: '',
  oldPrice: '',
  discountPercent: '',
  description: '',
  images: [],
  sizes: ['S', 'M', 'L', 'XL'],
  colors: [],
  stock: '10',
  featured: false,
  newArrival: true,
  onSale: false,
};

export const ProductsTab: React.FC<ProductsTabProps> = ({ products, categories }) => {
  const { showToast, saveProduct, deleteProduct } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);

  // Dual image addition state
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Size / Color custom inputs
  const [customSize, setCustomSize] = useState('');
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#EC4899');

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, searchTerm]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name || '',
    });
    setImageUrlInput('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      discountPercent: product.discountPercent ? String(product.discountPercent) : '',
      description: product.description,
      images: [...product.images],
      sizes: [...product.sizes],
      colors: [...product.colors],
      stock: String(product.stock),
      featured: product.featured,
      newArrival: product.newArrival,
      onSale: product.onSale,
    });
    setImageUrlInput('');
    setFormError('');
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setFormError('');
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        setUploadProgress(0);
        try {
          const url = await uploadImageToStorage(file, 'products', (pct) => setUploadProgress(pct));
          uploadedUrls.push(url);
        } catch {
          // Graceful data URL fallback if Storage rules aren't published yet
          const dataUrl = await new Promise<string>((res, rej) => {
            const reader = new FileReader();
            reader.onload = () => res(String(reader.result));
            reader.onerror = rej;
            reader.readAsDataURL(file);
          });
          uploadedUrls.push(dataUrl);
        }
      }
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
      showToast(`Added ${uploadedUrls.length} image(s).`);
    } catch (err) {
      setFormError(getFriendlyFirebaseError(err));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!isValidImageUrl(url)) {
      setFormError('Please paste a valid image URL starting with https:// or http://');
      return;
    }
    setFormError('');
    setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    setImageUrlInput('');
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= form.images.length) return;
    setForm((prev) => {
      const copy = [...prev.images];
      [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
      return { ...prev, images: copy };
    });
  };

  const removeImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const toggleSize = (size: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const addCustomSize = () => {
    const s = customSize.trim();
    if (!s || form.sizes.includes(s)) return;
    setForm((prev) => ({ ...prev, sizes: [...prev.sizes, s] }));
    setCustomSize('');
  };

  const toggleColor = (color: ProductColor) => {
    setForm((prev) => {
      const exists = prev.colors.some((c) => c.name.toLowerCase() === color.name.toLowerCase());
      return {
        ...prev,
        colors: exists
          ? prev.colors.filter((c) => c.name.toLowerCase() !== color.name.toLowerCase())
          : [...prev.colors, color],
      };
    });
  };

  const addCustomColor = () => {
    const name = customColorName.trim();
    if (!name) return;
    if (form.colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) return;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { name, hex: customColorHex }],
    }));
    setCustomColorName('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const price = Number(form.price);
    const oldPrice = form.oldPrice.trim() ? Number(form.oldPrice) : null;
    const stock = Math.max(0, Math.floor(Number(form.stock) || 0));

    if (!form.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Please enter a valid selling price greater than 0.');
      return;
    }
    if (oldPrice != null && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
      setFormError('Old price must be a valid positive number.');
      return;
    }

    const computedDiscount =
      form.discountPercent.trim() !== ''
        ? Math.max(0, Math.min(99, Math.round(Number(form.discountPercent) || 0)))
        : computeDiscountPercent(price, oldPrice);

    setSaving(true);
    try {
      await saveProduct({
        id: editingId || undefined,
        name: form.name.trim().slice(0, 140),
        category: form.category.trim().slice(0, 80) || 'Uncategorized',
        price,
        oldPrice: oldPrice && oldPrice > 0 ? oldPrice : null,
        discountPercent: computedDiscount,
        description: form.description.trim().slice(0, 3000),
        images: form.images.slice(0, 12),
        sizes: form.sizes.slice(0, 20),
        colors: form.colors.slice(0, 20),
        stock,
        featured: form.featured,
        newArrival: form.newArrival,
        onSale: form.onSale || computedDiscount > 0,
      });
      showToast(editingId ? 'Product updated successfully.' : 'Product added successfully.');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (product: Product) => {
    setPendingDelete(product);
  };

  const confirmDeleteProduct = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(pendingDelete.id);
      showToast(`"${pendingDelete.name}" deleted.`, 'info');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">Products</h1>
          <p className="mt-1 text-sm text-[#7B6D74] tabular-nums">
            {products.length} total product(s) in catalog
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-pink h-11 px-5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#8A7B82] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search products by name or category..."
          className="w-full h-11 pl-11 pr-4 rounded-full bg-white border border-[#E5DCE0] text-sm focus:outline-none focus:border-[#EC4899]"
        />
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EFE9EC] p-12 text-center">
          <p className="text-base font-semibold text-[#1F1A1D]">No products found</p>
          <p className="mt-1 text-sm text-[#7B6D74]">
            Click "Add Product" to upload your first item with photos, sizes, and colors.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#EFE9EC] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#7B6D74]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Flags</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECEF]">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FDF2F8]/35 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-12 h-14 rounded-xl overflow-hidden bg-[#F8F3F5] shrink-0">
                          <SafeImage
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1F1A1D] truncate max-w-[220px]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#8A7B82] tabular-nums">
                            {product.images.length} photo(s)
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-[#5E5258] whitespace-nowrap">
                      {product.category || '—'}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums whitespace-nowrap">
                      <p className="font-bold text-[#1F1A1D]">{formatTaka(product.price)}</p>
                      {product.oldPrice && product.oldPrice > product.price && (
                        <p className="text-xs text-[#9E8F96] line-through">
                          {formatTaka(product.oldPrice)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 tabular-nums whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          product.stock <= 0
                            ? 'text-rose-600'
                            : product.stock <= 5
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5E5258] whitespace-nowrap">
                      {[
                        product.newArrival && 'New',
                        product.featured && 'Featured',
                        product.onSale && 'Sale',
                      ]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="p-2 rounded-full text-[#4A4045] hover:bg-[#FDF2F8] hover:text-[#DB2777] cursor-pointer"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="p-2 rounded-full text-[#4A4045] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-[#1F1A1D]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            <div className="px-6 h-16 border-b border-[#EFE9EC] flex items-center justify-between shrink-0">
              <h2 className="font-sans text-lg font-bold text-[#1F1A1D]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full text-[#5E5258] hover:bg-[#FDF2F8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {formError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {formError}
                </div>
              )}

              {/* Dual Image Uploader */}
              <div className="space-y-3 bg-[#FAFAFA] border border-[#EFE9EC] rounded-2xl p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <ImagePlus className="w-4 h-4 text-[#DB2777]" />
                  <h3 className="text-sm font-bold text-[#1F1A1D]">Product Images</h3>
                </div>
                <p className="text-xs text-[#7B6D74]">
                  Upload from device/gallery (max 5 MB each) or paste an image URL. First image is
                  the cover photo.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-3 items-center">
                  {/* Method A: File upload */}
                  <label className="h-11 px-4 rounded-full bg-[#1F1A1D] hover:bg-[#332B30] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap">
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? `Uploading ${uploadProgress}%` : 'Choose File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* Method B: Paste URL */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Link2 className="w-4 h-4 text-[#8A7B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddImageUrl();
                          }
                        }}
                        placeholder="Paste image URL (https://...)"
                        className="w-full h-11 pl-10 pr-3 rounded-full border border-[#DFD6DB] bg-white text-xs focus:outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="h-11 px-4 rounded-full border border-[#EC4899] text-[#DB2777] hover:bg-[#FDF2F8] text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Preview & Reorder Grid */}
                {form.images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
                    {form.images.map((img, idx) => (
                      <div
                        key={`${img}_${idx}`}
                        className="relative group rounded-2xl overflow-hidden border border-[#E5DCE0] bg-white aspect-[4/5]"
                      >
                        <SafeImage
                          src={img}
                          alt={`Product photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#DB2777] text-white text-[10px] font-bold">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                          aria-label="Remove image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <div className="absolute bottom-1.5 inset-x-1.5 flex justify-between gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            className="w-6 h-6 rounded-full bg-white/90 disabled:opacity-40 text-[#1F1A1D] flex items-center justify-center cursor-pointer"
                            aria-label="Move left"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === form.images.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            className="w-6 h-6 rounded-full bg-white/90 disabled:opacity-40 text-[#1F1A1D] flex items-center justify-center cursor-pointer"
                            aria-label="Move right"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Core Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    Product Name <span className="text-[#DB2777]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Blush Rose Embroidered Three-Piece"
                    className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    list="xh-category-list"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    placeholder="Select or type category"
                    className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
                  />
                  <datalist id="xh-category-list">
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    Price (৳) <span className="text-[#DB2777]">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="1850"
                    className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                      Old Price (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.oldPrice}
                      onChange={(e) => setForm((p) => ({ ...p, oldPrice: e.target.value }))}
                      placeholder="Optional"
                      className="w-full h-11 px-3 rounded-xl border border-[#DFD6DB] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                      Discount (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={form.discountPercent}
                      onChange={(e) => setForm((p) => ({ ...p, discountPercent: e.target.value }))}
                      placeholder="Auto"
                      className="w-full h-11 px-3 rounded-xl border border-[#DFD6DB] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Fabric details, fit, care instructions..."
                    className="w-full p-3.5 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899] resize-none"
                  />
                </div>
              </div>

              {/* Sizes */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-[#1F1A1D]">Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {SIZE_PRESETS.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        form.sizes.includes(size)
                          ? 'bg-[#1F1A1D] text-white border-[#1F1A1D]'
                          : 'bg-white text-[#4A4045] border-[#DFD6DB] hover:border-[#EC4899]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                  {form.sizes
                    .filter((s) => !SIZE_PRESETS.includes(s))
                    .map((custom) => (
                      <button
                        key={custom}
                        type="button"
                        onClick={() => toggleSize(custom)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FDF2F8] text-[#BE185D] border border-[#F472B6] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {custom} <X className="w-3 h-3" />
                      </button>
                    ))}
                </div>
                <div className="flex gap-2 max-w-xs">
                  <input
                    type="text"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="Custom size (e.g. 38, 40)"
                    className="flex-1 h-9 px-3 rounded-xl border border-[#DFD6DB] text-xs focus:outline-none focus:border-[#EC4899]"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="h-9 px-3.5 rounded-xl bg-[#F5F2F4] hover:bg-[#FCE7F3] text-xs font-semibold text-[#1F1A1D] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-[#1F1A1D]">Colors</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((color) => {
                    const selected = form.colors.some(
                      (c) => c.name.toLowerCase() === color.name.toLowerCase()
                    );
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => toggleColor(color)}
                        className={`h-8 pl-2 pr-3 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#EC4899] bg-[#FDF2F8] text-[#9D174D] font-semibold'
                            : 'border-[#DFD6DB] bg-white text-[#4A4045]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: color.hex }}
                        />
                        {color.name}
                      </button>
                    );
                  })}
                  {form.colors
                    .filter((c) => !COLOR_PRESETS.some((p) => p.name.toLowerCase() === c.name.toLowerCase()))
                    .map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => toggleColor(c)}
                        className="h-8 pl-2 pr-2.5 rounded-full text-xs font-semibold border border-[#EC4899] bg-[#FDF2F8] text-[#9D174D] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {c.hex && (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                        )}
                        {c.name} <X className="w-3 h-3" />
                      </button>
                    ))}
                </div>
                <div className="flex gap-2 items-center max-w-sm">
                  <input
                    type="color"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-[#DFD6DB] p-0.5 cursor-pointer bg-white"
                  />
                  <input
                    type="text"
                    value={customColorName}
                    onChange={(e) => setCustomColorName(e.target.value)}
                    placeholder="Custom color name"
                    className="flex-1 h-9 px-3 rounded-xl border border-[#DFD6DB] text-xs focus:outline-none focus:border-[#EC4899]"
                  />
                  <button
                    type="button"
                    onClick={addCustomColor}
                    className="h-9 px-3.5 rounded-xl bg-[#F5F2F4] hover:bg-[#FCE7F3] text-xs font-semibold text-[#1F1A1D] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 pt-2 border-t border-[#F2ECEF]">
                {[
                  { key: 'newArrival' as const, label: 'New Arrival' },
                  { key: 'featured' as const, label: 'Featured' },
                  { key: 'onSale' as const, label: 'On Sale' },
                ].map((flag) => (
                  <label
                    key={flag.key}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#1F1A1D] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form[flag.key]}
                      onChange={(e) => setForm((p) => ({ ...p, [flag.key]: e.target.checked }))}
                      className="w-4 h-4 accent-[#EC4899] rounded cursor-pointer"
                    />
                    {flag.label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#EFE9EC]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 px-6 rounded-full border border-[#DFD6DB] text-sm font-semibold text-[#4A4045] hover:bg-[#FAFAFA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="btn-pink h-11 px-7 rounded-full text-sm font-semibold cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title="Delete Product?"
        description={
          pendingDelete
            ? `Are you sure you want to permanently delete "${pendingDelete.name}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteProduct}
      />
    </div>
  );
};
