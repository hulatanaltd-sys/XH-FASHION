import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { DeliveryZone, StoreSettings } from '../../types';
import { uploadImageToStorage } from '../../lib/storage';
import { hashAdminPin } from '../../lib/security';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';

interface SettingsTabProps {
  settings: StoreSettings;
  onChanged: () => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({ settings }) => {
  const { saveSettings, showToast } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [zones, setZones] = useState<DeliveryZone[]>(settings.deliveryZones || []);
  const [newZoneLabel, setNewZoneLabel] = useState('');
  const [newZoneCharge, setNewZoneCharge] = useState('');
  const [newZoneEta, setNewZoneEta] = useState('');

  const [newPin, setNewPin] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'hero' | 'promo' | null>(null);

  useEffect(() => {
    setForm(settings);
    setZones(settings.deliveryZones || []);
  }, [settings]);

  const handleAddZone = () => {
    const label = newZoneLabel.trim();
    const charge = Number(newZoneCharge);
    if (!label || !Number.isFinite(charge) || charge < 0) return;
    setZones((prev) => [
      ...prev,
      {
        id: `zone-${Date.now().toString(36)}`,
        label,
        charge: Math.round(charge),
        eta: newZoneEta.trim() || undefined,
      },
    ]);
    setNewZoneLabel('');
    setNewZoneCharge('');
    setNewZoneEta('');
  };

  const moveZone = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= zones.length) return;
    setZones((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleBannerUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'hero' | 'promo'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const url = await uploadImageToStorage(file, 'banners');
      setForm((prev) => ({
        ...prev,
        ...(field === 'hero' ? { heroBannerUrl: url } : { promoBannerUrl: url }),
      }));
      showToast('Banner uploaded to Storage.');
    } catch {
      showToast('Upload failed — paste an image URL instead or check Storage rules.', 'error');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const patch: Partial<StoreSettings> = {
        ...form,
        deliveryZones: zones,
        deliveryChargeInsideDhaka: zones[0]?.charge ?? 70,
        deliveryChargeOutsideDhaka: zones[1]?.charge ?? 140,
        freeDeliveryThreshold: Math.max(0, Number(form.freeDeliveryThreshold) || 0),
      };
      if (newPin.trim().length >= 4) {
        patch.adminPinHash = await hashAdminPin(newPin.trim());
        setNewPin('');
      }
      await saveSettings(patch);
      showToast('Website settings saved live!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Delivery Zones & Options matching image_4d2d9541 */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-bold text-[#1F1A1D]">
              Delivery Zones & Options ({zones.length}/15)
            </h2>
            <p className="text-xs text-[#7B6D74]">
              Customize delivery charges by area (e.g. Inside Dhaka ৳70, Outside Dhaka ৳140) or add/remove custom options anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setZones([
                { id: 'dhaka', label: 'Inside Dhaka (ঢাকার ভেতরে)', charge: 70, eta: '1–2 days' },
                { id: 'outside', label: 'Outside Dhaka (ঢাকার বাইরে)', charge: 140, eta: '2–4 days' },
              ])
            }
            className="h-9 px-3.5 rounded-full border border-[#E5DCE0] hover:border-[#EC4899] text-xs font-semibold text-[#4A4045] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset ৳70 / ৳140
          </button>
        </div>

        <div className="space-y-3">
          {zones.map((zone, idx) => (
            <div
              key={zone.id}
              className="rounded-2xl border border-[#EFE9EC] bg-[#FAFAFA]/60 p-3.5 grid grid-cols-1 md:grid-cols-[1fr_140px_140px_auto] gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] font-medium text-[#7B6D74] mb-1">
                  Area / Option Name
                </label>
                <input
                  type="text"
                  value={zone.label}
                  onChange={(e) =>
                    setZones((prev) =>
                      prev.map((z, i) => (i === idx ? { ...z, label: e.target.value } : z))
                    )
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#7B6D74] mb-1">
                  Charge (৳)
                </label>
                <input
                  type="number"
                  min={0}
                  value={zone.charge}
                  onChange={(e) =>
                    setZones((prev) =>
                      prev.map((z, i) => (i === idx ? { ...z, charge: Number(e.target.value) } : z))
                    )
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#7B6D74] mb-1">
                  ETA (Optional)
                </label>
                <input
                  type="text"
                  value={zone.eta || ''}
                  onChange={(e) =>
                    setZones((prev) =>
                      prev.map((z, i) => (i === idx ? { ...z, eta: e.target.value } : z))
                    )
                  }
                  placeholder="1–2 days"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveZone(idx, -1)}
                  className="w-9 h-10 rounded-xl border border-[#E5DCE0] bg-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === zones.length - 1}
                  onClick={() => moveZone(idx, 1)}
                  className="w-9 h-10 rounded-xl border border-[#E5DCE0] bg-white disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={zones.length <= 1}
                  onClick={() => setZones((prev) => prev.filter((_, i) => i !== idx))}
                  className="w-9 h-10 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dashed Pink Add New Delivery Option card matching image_4d2d9541 */}
        <div className="rounded-2xl border border-dashed border-[#F472B6] bg-[#FDF2F8]/60 p-4 space-y-3">
          <p className="text-xs font-bold text-[#DB2777]">+ Add New Delivery Option</p>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_130px_130px_auto] gap-3 items-end">
            <div>
              <label className="block text-[11px] text-[#6E6067] mb-1">Option Name</label>
              <input
                type="text"
                value={newZoneLabel}
                onChange={(e) => setNewZoneLabel(e.target.value)}
                placeholder="e.g. Dhaka Sub-Area / Express"
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6E6067] mb-1">Charge (৳)</label>
              <input
                type="number"
                min={0}
                value={newZoneCharge}
                onChange={(e) => setNewZoneCharge(e.target.value)}
                placeholder="100"
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6E6067] mb-1">ETA</label>
              <input
                type="text"
                value={newZoneEta}
                onChange={(e) => setNewZoneEta(e.target.value)}
                placeholder="2–3 days"
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5DCE0] bg-white text-sm focus:outline-none focus:border-[#EC4899]"
              />
            </div>
            <button
              type="button"
              onClick={handleAddZone}
              className="h-10 px-5 rounded-xl bg-[#1F1A1D] hover:bg-[#332B30] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* Free Delivery + DBBL Account */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#F2ECEF]">
          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Free Delivery Over (৳, 0 to disable)
            </label>
            <input
              type="number"
              min={0}
              value={form.freeDeliveryThreshold}
              onChange={(e) =>
                setForm((p) => ({ ...p, freeDeliveryThreshold: Number(e.target.value) }))
              }
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm tabular-nums focus:outline-none focus:border-[#EC4899]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Dutch-Bangla Bank (DBBL) Account Number
            </label>
            <input
              type="text"
              value={form.dbblAccountNumber}
              onChange={(e) => setForm((p) => ({ ...p, dbblAccountNumber: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm font-semibold tabular-nums focus:outline-none focus:border-[#EC4899]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              DBBL Account Holder Name
            </label>
            <input
              type="text"
              value={form.dbblAccountName}
              onChange={(e) => setForm((p) => ({ ...p, dbblAccountName: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
            />
          </div>
        </div>
      </div>

      {/* Storefront Copy & Banner Images */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-5">
        <h2 className="font-sans text-base font-bold text-[#1F1A1D]">
          Storefront Copy & Banner Images
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Top Announcement Bar (EN)
            </label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm((p) => ({ ...p, announcementText: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A1D] mb-1.5">
              Top Announcement Bar (বাংলা)
            </label>
            <input
              type="text"
              value={form.announcementTextBn}
              onChange={(e) => setForm((p) => ({ ...p, announcementTextBn: e.target.value }))}
              className="w-full h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm focus:outline-none focus:border-[#EC4899]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1F1A1D]">Hero Banner Image</label>
            <div className="flex gap-2">
              <label className="h-10 px-3.5 rounded-xl bg-[#1F1A1D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingField === 'hero' ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={(e) => handleBannerUpload(e, 'hero')}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={form.heroBannerUrl}
                onChange={(e) => setForm((p) => ({ ...p, heroBannerUrl: e.target.value }))}
                placeholder="Custom hero URL"
                className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[#DFD6DB] text-xs"
              />
            </div>
            {form.heroBannerUrl && (
              <div className="h-24 rounded-xl overflow-hidden border border-[#EFE9EC]">
                <SafeImage src={form.heroBannerUrl} alt="Hero preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1F1A1D]">Promo Banner Image</label>
            <div className="flex gap-2">
              <label className="h-10 px-3.5 rounded-xl bg-[#1F1A1D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingField === 'promo' ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingField !== null}
                  onChange={(e) => handleBannerUpload(e, 'promo')}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={form.promoBannerUrl}
                onChange={(e) => setForm((p) => ({ ...p, promoBannerUrl: e.target.value }))}
                placeholder="Custom promo URL"
                className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[#DFD6DB] text-xs"
              />
            </div>
            {form.promoBannerUrl && (
              <div className="h-24 rounded-xl overflow-hidden border border-[#EFE9EC]">
                <SafeImage src={form.promoBannerUrl} alt="Promo preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Info & Optional Security PIN Update */}
      <div className="bg-white rounded-3xl border border-[#EFE9EC] p-5 sm:p-6 space-y-4">
        <h2 className="font-sans text-base font-bold text-[#1F1A1D]">
          Contact Details & Security
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={form.contactPhone}
            onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
            placeholder="Contact phone"
            className="h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm"
          />
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
            placeholder="Contact email"
            className="h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm"
          />
          <input
            type="text"
            value={form.contactAddress}
            onChange={(e) => setForm((p) => ({ ...p, contactAddress: e.target.value }))}
            placeholder="Address"
            className="h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm"
          />
          <input
            type="password"
            inputMode="numeric"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="Optional: set a new control panel PIN"
            className="h-11 px-4 rounded-xl border border-[#DFD6DB] text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="btn-pink h-12 px-8 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </div>
    </form>
  );
};
