import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { Category } from '../../types';
import { isValidImageUrl, slugify } from '../../lib/format';
import { uploadImageToStorage } from '../../lib/storage';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { ConfirmDeleteModal } from '../../components/ConfirmDeleteModal';

interface CategoriesTabProps {
  categories: Category[];
  onChanged: () => Promise<void>;
}

export const CategoriesTab: React.FC<CategoriesTabProps> = ({ categories }) => {
  const { showToast, saveCategory, deleteCategory } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [order, setOrder] = useState('0');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setNameBn('');
    setImageUrl('');
    setOrder(String(categories.length));
    setError('');
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setNameBn(cat.nameBn || '');
    setImageUrl(cat.imageUrl || '');
    setOrder(String(cat.order ?? 0));
    setError('');
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadImageToStorage(file, 'categories');
      setImageUrl(url);
      showToast('Category image uploaded.');
    } catch {
      const dataUrl = await new Promise<string>((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(String(reader.result));
        reader.onerror = rej;
        reader.readAsDataURL(file);
      });
      setImageUrl(dataUrl);
      showToast('Category image attached.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    if (imageUrl.trim() && !imageUrl.startsWith('data:') && !isValidImageUrl(imageUrl)) {
      setError('Please enter a valid image URL.');
      return;
    }

    setSaving(true);
    try {
      await saveCategory({
        id: editingId || undefined,
        name: name.trim().slice(0, 80),
        nameBn: nameBn.trim().slice(0, 80),
        slug: slugify(name),
        imageUrl: imageUrl.trim(),
        order: Number(order) || 0,
      });
      showToast(editingId ? 'Category updated.' : 'Category created.');
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (cat: Category) => {
    setPendingDelete(cat);
  };

  const confirmDeleteCategory = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteCategory(pendingDelete.id);
      if (editingId === pendingDelete.id) resetForm();
      showToast(`Category "${pendingDelete.name}" deleted.`, 'info');
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1F1A1D]">Categories</h2>
        <p className="mt-1 text-sm text-[#7B6D74]">
          Organize your storefront navigation and circular category carousel.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="bg-white rounded-3xl border border-[#EFE9EC] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-sans text-base font-bold text-[#1F1A1D]">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#7B6D74] hover:text-[#DB2777] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Category Name (English) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Three-Piece, Sarees, Kurtis"
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Bangla Name (Optional)
            </label>
            <input
              type="text"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              placeholder="যেমন: থ্রি-পিস, শাড়ি, কুর্তি"
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Category Image
            </label>
            <div className="flex gap-2">
              <label className="h-10 px-3.5 rounded-xl bg-[#1F1A1D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste image URL"
                className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[#DFD6DB] text-xs"
              />
            </div>
            {imageUrl && (
              <div className="mt-3 w-20 h-20 rounded-full overflow-hidden border border-[#E5DCE0]">
                <SafeImage src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Display Order
            </label>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-[#DFD6DB] text-sm tabular-nums"
            />
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="btn-pink w-full h-11 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}
          </button>
        </form>

        <div className="bg-white rounded-3xl border border-[#EFE9EC] overflow-hidden">
          {categories.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#7B6D74]">No categories added yet.</div>
          ) : (
            <div className="divide-y divide-[#F2ECEF]">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[#FDF2F8]/35 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-14 h-14 rounded-full overflow-hidden bg-[#F8F3F5] border border-[#EFE9EC] shrink-0">
                      <SafeImage src={cat.imageUrl} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1F1A1D] truncate">{cat.name}</p>
                      <p className="text-xs text-[#7B6D74] truncate">
                        {[cat.nameBn, `Order: ${cat.order ?? 0}`].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(cat)}
                      className="p-2 rounded-full text-[#4A4045] hover:bg-[#FDF2F8] hover:text-[#DB2777] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="p-2 rounded-full text-[#4A4045] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDeleteModal
        open={Boolean(pendingDelete)}
        title="Delete Category?"
        description={
          pendingDelete
            ? `Are you sure you want to delete category "${pendingDelete.name}"?`
            : ''
        }
        confirmLabel="Delete Category"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeleteCategory}
      />
    </div>
  );
};
