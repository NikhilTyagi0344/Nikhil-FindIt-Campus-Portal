import { useEffect, useRef, useState } from 'react';
import { Activity, Camera, Save, Shield, Trash2, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from '../../components/common/Avatar';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/portalServices';
import { formatDate, formatDateTime, getErrorMessage } from '../../utils/formatters';

/**
 * Page 17: User Profile enabling personal contact edits, local profile picture
 * upload/removal, and personal student activity history inspection.
 */
export default function ProfilePage() {
  const { user, counts, setUser } = useAuth();
  const avatarInputRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const [activityLogs, setActivityLogs] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    userService
      .getActivity({ limit: 15 })
      .then((res) => setActivityLogs(res.logs || []))
      .catch(() => setActivityLogs([]))
      .finally(() => setLoadingActivity(false));
  }, []);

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

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Profile picture must be under 2 MB.');
      return;
    }

    try {
      setAvatarBusy(true);
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await userService.uploadAvatar(formData);
      setUser(res.user);
      toast.success(res.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setAvatarBusy(true);
      const res = await userService.removeAvatar();
      setUser(res.user);
      toast.success(res.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Student Profile &amp; Activity History
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile photo, campus contact details, and personal action audit log.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="surface-card flex flex-col items-center p-6 text-center md:col-span-4">
          <div className="relative">
            <Avatar user={user} size="lg" />
            <button
              type="button"
              disabled={avatarBusy}
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Upload profile picture"
              className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-[#4F46E5] text-white shadow hover:bg-[#4338CA] dark:border-slate-900"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              disabled={avatarBusy}
              onClick={() => avatarInputRef.current?.click()}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              {avatarBusy ? 'Updating...' : 'Change Photo'}
            </button>
            {user?.avatarImage && (
              <button
                type="button"
                disabled={avatarBusy}
                onClick={handleRemoveAvatar}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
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

      {/* Personal Student Activity History */}
      <section className="surface-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#4F46E5]" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            My Account Activity History
          </h2>
        </div>

        {loadingActivity ? (
          <TableSkeleton rows={4} />
        ) : activityLogs.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No activity recorded yet. Reporting items, updating profile, and submitting claims will appear here.
          </p>
        ) : (
          <div className="space-y-2.5">
            {activityLogs.map((entry) => (
              <div
                key={entry._id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 p-3 text-xs sm:flex-row sm:items-center dark:border-slate-800"
              >
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300">
                    {entry.action}
                  </span>
                  <span className="text-slate-700 dark:text-slate-200">{entry.details}</span>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {formatDateTime(entry.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
