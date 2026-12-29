import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import ImageDropzone from './ImageDropzone';
import SmartMatchPanel from './SmartMatchPanel';
import { itemService } from '../../services/itemService';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES, ITEM_COLOURS } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Shared item creation and edit form powering Report Lost, Report Found, and Edit Item.
 * Uploads photos via multipart/form-data and displays instant Smart Matches upon submit.
 */
export default function ItemForm({
  reportType = 'lost',
  initialItem = null,
  mode = 'create',
}) {
  const navigate = useNavigate();
  const isEdit = mode === 'edit' && Boolean(initialItem);

  const [form, setForm] = useState({
    title: initialItem?.title || '',
    type: initialItem?.type || reportType,
    category: initialItem?.category || ITEM_CATEGORIES[0],
    colour: initialItem?.colour || ITEM_COLOURS[0],
    brand: initialItem?.brand || '',
    location: initialItem?.location || CAMPUS_LOCATIONS[0],
    dateLostOrFound: initialItem?.dateLostOrFound
      ? new Date(initialItem.dateLostOrFound).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    description: initialItem?.description || '',
    handoverLocation:
      initialItem?.handoverLocation || 'Campus Security Desk (Main Gate)',
    verificationHint: initialItem?.verificationHint || '',
  });

  const [existingImages, setExistingImages] = useState(initialItem?.images || []);
  const [newFiles, setNewFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);
  const [duplicates, setDuplicates] = useState([]);

  // Check for similar same-type active listings while drafting a new report.
  useEffect(() => {
    if (isEdit || form.title.trim().length < 4) {
      setDuplicates([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      itemService
        .checkDuplicates({
          title: form.title,
          type: form.type,
          category: form.category,
          colour: form.colour,
          brand: form.brand,
          location: form.location,
          description: form.description,
        })
        .then((res) => setDuplicates(res.duplicates || []))
        .catch(() => setDuplicates([]));
    }, 350);

    return () => clearTimeout(timer);
  }, [
    isEdit,
    form.title,
    form.type,
    form.category,
    form.colour,
    form.brand,
    form.location,
    form.description,
  ]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('type', form.type);
      formData.append('category', form.category);
      formData.append('colour', form.colour);
      formData.append('brand', form.brand.trim() || 'Generic / Unbranded');
      formData.append('location', form.location);
      formData.append('dateLostOrFound', form.dateLostOrFound);
      formData.append('description', form.description.trim());
      formData.append('handoverLocation', form.handoverLocation.trim());
      formData.append('verificationHint', form.verificationHint.trim());

      if (isEdit) {
        formData.append('retainedImages', JSON.stringify(existingImages));
      }

      for (const fileWrapper of newFiles) {
        formData.append('images', fileWrapper.file);
      }

      if (isEdit) {
        const res = await itemService.updateItem(initialItem._id, formData);
        toast.success(res.message);
        navigate(`/items/${initialItem._id}`);
      } else {
        const res = await itemService.createItem(formData);
        toast.success(res.message);
        setCreatedResult(res);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (createdResult) {
    return (
      <div className="space-y-6">
        <div className="surface-card border-emerald-200 p-6 sm:p-8 dark:border-emerald-500/30">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981] dark:bg-emerald-500/15">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Report Submitted Successfully!
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {createdResult.message} Meanwhile, inspect potential opposite-type campus matches
                computed right now below.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/items/${createdResult.item._id}`)}
                  className="btn-primary"
                >
                  Open Report Details
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/my-reports')}
                  className="btn-secondary"
                >
                  Go to My Reports
                </button>
              </div>
            </div>
          </div>
        </div>

        <SmartMatchPanel
          matches={createdResult.smartMatches || []}
          sourceType={createdResult.item.type}
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card space-y-6 p-6 sm:p-8">
      <div className="flex items-start gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-4 text-xs text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-950/30 dark:text-indigo-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
        <p>
          Provide accurate item name, category, colour, brand, and campus location so FindIt&apos;s
          Smart Matching engine automatically detects high-confidence matches.
        </p>
      </div>

      {/* Duplicate Listing Detection Warning */}
      {duplicates.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs dark:border-amber-500/30 dark:bg-amber-950/30">
          <div className="flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="font-bold">Possible Duplicate Listing Detected</p>
              <p className="mt-0.5 text-amber-800 dark:text-amber-300">
                Similar active {form.type} listing(s) already exist on FindIt. Check before submitting a duplicate:
              </p>
              <ul className="mt-2 space-y-1">
                {duplicates.map((dup) => (
                  <li key={dup.item._id} className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      • {dup.item.title} ({dup.score}% similar • {dup.item.location})
                    </span>
                    <Link
                      to={`/items/${dup.item._id}`}
                      target="_blank"
                      className="font-bold text-[#4F46E5] hover:underline dark:text-indigo-300"
                    >
                      Inspect →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Item Name / Title *
          </label>
          <input
            name="title"
            required
            minLength={3}
            maxLength={120}
            value={form.title}
            onChange={handleChange}
            placeholder={
              form.type === 'lost'
                ? 'e.g. Apple AirPods Pro 2nd Gen in White Case'
                : 'e.g. Black Casio Scientific Calculator Found in Lab'
            }
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Category *
          </label>
          <select name="category" value={form.category} onChange={handleChange} className="input-field">
            {ITEM_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Primary Colour *
          </label>
          <select name="colour" value={form.colour} onChange={handleChange} className="input-field">
            {ITEM_COLOURS.map((colour) => (
              <option key={colour} value={colour}>
                {colour}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Brand / Manufacturer
          </label>
          <input
            name="brand"
            value={form.brand}
            onChange={handleChange}
            placeholder="e.g. Apple, Sony, Casio, Hydro Flask"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Campus Location {form.type === 'lost' ? 'Lost' : 'Found'} *
          </label>
          <select name="location" value={form.location} onChange={handleChange} className="input-field">
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Date {form.type === 'lost' ? 'Lost' : 'Found'} *
          </label>
          <input
            type="date"
            name="dateLostOrFound"
            required
            max={new Date().toISOString().slice(0, 10)}
            value={form.dateLostOrFound}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            {form.type === 'found' ? 'Handover / Pickup Desk' : 'Preferred Return Desk'}
          </label>
          <input
            name="handoverLocation"
            value={form.handoverLocation}
            onChange={handleChange}
            placeholder="Campus Security Desk (Main Gate)"
            className="input-field"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Detailed Description *
          </label>
          <textarea
            name="description"
            required
            minLength={10}
            maxLength={1500}
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe distinguishing characteristics, room/floor details, pouch/cover, without revealing confidential serial numbers publicly..."
            className="input-field"
          />
        </div>

        {form.type === 'found' && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Ownership Verification Prompt (Shown to Claimants)
            </label>
            <input
              name="verificationHint"
              value={form.verificationHint}
              onChange={handleChange}
              placeholder="e.g. Confirm the lockscreen image or initials engraved inside the case"
              className="input-field"
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Item Photographs (Drag &amp; Drop)
          </label>
          <ImageDropzone
            files={newFiles}
            setFiles={setNewFiles}
            existingImages={existingImages}
            onRemoveExisting={(img) =>
              setExistingImages((prev) => prev.filter((item) => item !== img))
            }
            maxFiles={4}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn-primary px-6">
          <Send className="h-4 w-4" />
          {submitting
            ? 'Saving Report...'
            : isEdit
              ? 'Save Changes'
              : form.type === 'lost'
                ? 'Submit Lost Report'
                : 'Submit Found Report'}
        </button>
      </div>
    </form>
  );
}
