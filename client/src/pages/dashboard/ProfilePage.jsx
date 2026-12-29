import { useState } from 'react';
import { Save, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/portalServices';
import { formatDate, getErrorMessage, getInitials } from '../../utils/formatters';

/**
 * Page 17: User Profile enabling personal contact, department, and bio updates.
 */
export default function ProfilePage() {
  const { user, counts, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await userService.updateProfile(form);
      setUser(res.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
        Student Profile
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Keep your campus contact details current for rapid pickup coordination.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="surface-card flex flex-col items-center p-6 text-center md:col-span-4">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl font-display text-2xl font-extrabold text-white shadow-sm"
            style={{ backgroundColor: user?.avatarColor || '#4F46E5' }}
          >
            {getInitials(user?.name)}
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            {user?.name}
          </h2>
          <p className="text-xs font-semibold text-[#4F46E5] dark:text-indigo-400">
            {user?.studentId}
          </p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            {user?.role === 'admin' ? <Shield className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
            {user?.role === 'admin' ? 'Portal Administrator' : 'Verified Campus Student'}
          </span>

          <div className="mt-6 w-full space-y-2 border-t border-slate-100 pt-4 text-left text-xs dark:border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">Reports Logged</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {counts.reportsCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Claims Submitted</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {counts.claimsCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Member Since</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {formatDate(user?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="surface-card space-y-4 p-6 md:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Campus Email (Locked)
              </label>
              <input disabled value={user?.email || ''} className="input-field opacity-65" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Department
              </label>
              <input
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Contact Phone
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Short Bio / Campus Role
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="e.g. 3rd Year CSE undergraduate, Robotics Club..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
