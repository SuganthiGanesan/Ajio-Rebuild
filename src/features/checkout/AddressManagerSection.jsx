import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Check, Edit2, MapPin, Plus, Star, Trash2 } from 'lucide-react';
import Button from '../../components/common/Button';
import {
  addUserAddress,
  editUserAddress,
  makeDefaultAddress,
  removeUserAddress,
} from '../../redux/slices/authSlice';
import { validateAddressPayload } from '../../services/checkoutService';

const EMPTY_FORM = {
  full_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  pincode: '',
  address_type: 'Home',
  is_default: false,
};

export default function AddressManagerSection({
  userId,
  addresses = [],
  selectedAddressId = null,
  onSelectAddress,
  selectable = true,
}) {
  const dispatch = useDispatch();

  const [formMode, setFormMode] = useState(null); // null | 'create' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  const openCreateForm = () => {
    setForm({ ...EMPTY_FORM, is_default: addresses.length === 0 });
    setEditingId(null);
    setFormError('');
    setFormMode('create');
  };

  const openEditForm = (addr) => {
    setForm({
      full_name: addr.full_name || '',
      phone: addr.phone || '',
      address_line1: addr.address_line1 || '',
      address_line2: addr.address_line2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      address_type: addr.address_type || 'Home',
      is_default: Boolean(addr.is_default),
    });
    setEditingId(addr.id);
    setFormError('');
    setFormMode('edit');
  };

  const closeForm = () => {
    setFormMode(null);
    setEditingId(null);
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setActionError('');

    const validationMsg = validateAddressPayload(form);
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    setSaving(true);
    try {
      let saved;
      if (formMode === 'edit' && editingId) {
        saved = await dispatch(
          editUserAddress({ userId, addressId: editingId, address: form })
        ).unwrap();
      } else {
        saved = await dispatch(
          addUserAddress({ userId, address: form })
        ).unwrap();
      }
      if (selectable && saved?.id && onSelectAddress) {
        onSelectAddress(saved.id);
      }
      closeForm();
    } catch (err) {
      setFormError(typeof err === 'string' ? err : 'Could not save address.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (addressId) => {
    setActionError('');
    try {
      await dispatch(removeUserAddress({ userId, addressId })).unwrap();
      if (selectable && selectedAddressId === addressId && onSelectAddress) {
        const fallback = addresses.find((a) => a.id !== addressId);
        onSelectAddress(fallback?.id || null);
      }
    } catch (err) {
      setActionError(typeof err === 'string' ? err : 'Could not delete address.');
    }
  };

  const handleSetDefault = async (addressId) => {
    setActionError('');
    try {
      await dispatch(makeDefaultAddress({ userId, addressId })).unwrap();
    } catch (err) {
      setActionError(typeof err === 'string' ? err : 'Could not mark address as default.');
    }
  };

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#2c4152]" />
          <h2 className="text-base font-bold text-[#2c4152]">
            {selectable ? 'Select Delivery Address' : 'Saved Addresses'}
          </h2>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={formMode ? closeForm : openCreateForm}
        >
          <Plus className="h-3.5 w-3.5" />
          {formMode ? 'Cancel' : 'Add New Address'}
        </Button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mt-3 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          {actionError}
        </div>
      )}

      {formMode && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-4 grid grid-cols-1 gap-3 rounded-sm border border-slate-200 bg-[#f8f9fa] p-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
              {formMode === 'edit' ? 'Edit Delivery Address' : 'New Delivery Address'}
            </h3>
          </div>

          {formError && (
            <p
              role="alert"
              className="sm:col-span-2 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {formError}
            </p>
          )}

          <div>
            <label htmlFor="addr-name" className="block text-[11px] font-semibold text-[#2c4152]">
              Full Name *
            </label>
            <input
              id="addr-name"
              type="text"
              placeholder="Recipient Full Name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div>
            <label htmlFor="addr-phone" className="block text-[11px] font-semibold text-[#2c4152]">
              Phone Number *
            </label>
            <input
              id="addr-phone"
              type="tel"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="addr-line1" className="block text-[11px] font-semibold text-[#2c4152]">
              Address Line 1 *
            </label>
            <input
              id="addr-line1"
              type="text"
              placeholder="Flat / House No., Building, Street"
              value={form.address_line1}
              onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="addr-line2" className="block text-[11px] font-semibold text-[#2c4152]">
              Address Line 2 (Optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              placeholder="Landmark / Locality / Apartment"
              value={form.address_line2}
              onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div>
            <label htmlFor="addr-city" className="block text-[11px] font-semibold text-[#2c4152]">
              City *
            </label>
            <input
              id="addr-city"
              type="text"
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div>
            <label htmlFor="addr-state" className="block text-[11px] font-semibold text-[#2c4152]">
              State *
            </label>
            <input
              id="addr-state"
              type="text"
              placeholder="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div>
            <label htmlFor="addr-pincode" className="block text-[11px] font-semibold text-[#2c4152]">
              PIN Code *
            </label>
            <input
              id="addr-pincode"
              type="text"
              maxLength={6}
              placeholder="6-digit PIN code"
              value={form.pincode}
              onChange={(e) =>
                setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })
              }
              className="mt-1 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-xs text-[#2c4152]"
            />
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-[#2c4152]">Address Type</span>
            <div className="mt-1 flex gap-2">
              {['Home', 'Work', 'Other'].map((type) => {
                const active = form.address_type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, address_type: type })}
                    className={`rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2c4152] bg-[#2c4152] text-white'
                        : 'border-slate-300 bg-white text-[#2c4152] hover:border-[#2c4152]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2 text-xs text-[#2c4152] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_default}
                onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
              />
              Set as default delivery address
            </label>
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? 'Saving...' : formMode === 'edit' ? 'Update Address' : 'Save Address'}
            </Button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="mt-4 rounded-sm border border-dashed border-slate-300 bg-[#f8f9fa] p-5 text-center text-xs text-slate-600">
          No saved delivery addresses yet. Add one above to proceed cleanly.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {addresses.map((addr) => {
            const isSelected = selectable && selectedAddressId === addr.id;
            return (
              <div
                key={addr.id}
                className={`flex flex-col justify-between rounded-sm border p-4 text-xs transition-all ${
                  isSelected
                    ? 'border-[#2c4152] bg-[#f8fafc] ring-1 ring-[#2c4152]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {selectable && (
                        <button
                          type="button"
                          onClick={() => onSelectAddress?.(addr.id)}
                          aria-pressed={isSelected}
                          aria-label={`Deliver to ${addr.full_name}`}
                          className={`inline-flex h-4 w-4 items-center justify-center rounded-full border cursor-pointer ${
                            isSelected
                              ? 'border-[#2c4152] bg-[#2c4152] text-white'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="h-2.5 w-2.5" />}
                        </button>
                      )}
                      <span className="font-bold text-[#2c4152]">{addr.full_name}</span>
                      <span className="rounded-sm bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">
                        {addr.address_type || 'Home'}
                      </span>
                    </div>

                    {addr.is_default && (
                      <span className="rounded-sm bg-[#2c4152] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        DEFAULT
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => selectable && onSelectAddress?.(addr.id)}
                    className={`mt-2 block w-full text-left ${selectable ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <p className="text-slate-700">{addr.address_line1}</p>
                    {addr.address_line2 && <p className="text-slate-600">{addr.address_line2}</p>}
                    <p className="text-slate-700">
                      {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                    </p>
                    <p className="mt-1 font-medium text-[#2c4152]">Mobile: {addr.phone}</p>
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => openEditForm(addr)}
                    className="inline-flex items-center gap-1 font-semibold text-[#2c4152] hover:underline cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" />
                    Edit
                  </button>

                  {!addr.is_default && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#866528] hover:underline cursor-pointer"
                    >
                      <Star className="h-3 w-3" />
                      Make Default
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id)}
                    className="inline-flex items-center gap-1 font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
