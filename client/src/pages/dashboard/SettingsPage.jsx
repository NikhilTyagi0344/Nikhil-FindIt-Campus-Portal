import { useState } from 'react';
import { BellRing, KeyRound, Laptop, Moon, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import PasswordStrengthMeter from '../../components/common/PasswordStrengthMeter';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { authService } from '../../services/authService';
import { userService } from '../../services/portalServices';
import { getErrorMessage } from '../../utils/formatters';

/**
 * Page 18: Settings managing appearance mode, alert preferences, and password updates.
 */
export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [prefs, setPrefs] = useState({
    matchAlerts: user?.preferences?.matchAlerts ?? true,
    claimAlerts: user?.preferences?.claimAlerts ?? true,
    statusUpdates: user?.preferences?.statusUpdates ?? true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPass, setChangingPass] = useState(false);

  const handleThemeSelect = async (nextTheme) => {
    setTheme(nextTheme);
    try {
      const res = await userService.updateProfile({
        preferences: { ...prefs, theme: nextTheme },
      });
      setUser(res.user);
    } catch {
      // Theme still applies immediately in localStorage even offline.
    }
  };

  const handleSavePreferences = async () => {
    try {
      setSavingPrefs(true);
      const res = await userService.updateProfile({
        preferences: { ...prefs, theme },
      });
      setUser(res.user);
      toast.success('Notification preferences updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    try {
      setChangingPass(true);
      await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed securely.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Portal Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize interface theme, alert channels, and account security credentials.
        </p>
      </div>

      {/* Appearance */}
      <section className="surface-card p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Appearance Mode
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Switch cleanly between high-contrast Daylight and Dark Slate surfaces.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { id: 'light', label: 'Light Mode', icon: Sun },
            { id: 'dark', label: 'Dark Mode', icon: Moon },
            { id: 'system', label: 'System Auto', icon: Laptop },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleThemeSelect(opt.id)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
                theme === opt.id
                  ? 'border-[#4F46E5] bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <opt.icon className="h-4 w-4" />
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="surface-card p-6">
        <div className="flex items-center gap-2">
          <BellRing className="h-5 w-5 text-[#10B981]" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Alert Preferences
          </h2>
        </div>

        <div className="mt-4 space-y-3">
          {[
            {
              key: 'matchAlerts',
              title: 'Smart Match Alerts',
              desc: 'Notify when an opposite-type item matches your active listing >= 60%.',
            },
            {
              key: 'claimAlerts',
              title: 'Ownership Claim Updates',
              desc: 'Receive notifications when claims are submitted or verified by admin.',
            },
            {
              key: 'statusUpdates',
              title: 'Report Moderation Notices',
              desc: 'Receive approval, revision, or item-returned confirmation messages.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleSavePreferences}
            disabled={savingPrefs}
            className="btn-secondary text-xs"
          >
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </section>

      {/* Change Password */}
      <form onSubmit={handleChangePassword} className="surface-card space-y-4 p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#4F46E5]" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Change Password
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <PasswordStrengthMeter password={passwords.newPassword} />

        <div className="flex justify-end">
          <button type="submit" disabled={changingPass} className="btn-primary text-xs">
            {changingPass ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
