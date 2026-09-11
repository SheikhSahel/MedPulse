'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Bell, Shield, User, Moon, Sun, Monitor, Globe, Lock, Smartphone, Mail, Save, Camera, Loader2,
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { useAuth } from '@/providers/AuthProvider';
import { useToastStore } from '@/components/ui/toast';
import { useI18n } from '@/lib/i18n';
import { FIRESTORE_ENABLED, getDb } from '@/lib/firebase';
import { cn } from '@/lib/utils';

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
        enabled ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'
      )}
    >
      <span className={cn('pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200', enabled ? 'translate-x-5' : 'translate-x-0')} />
    </button>
  );
}

interface SettingsData {
  notifications: { email: boolean; push: boolean; sms: boolean; appointmentReminder: boolean; labResults: boolean; systemAlerts: boolean; marketingEmails: boolean; };
  security: { twoFactor: boolean; sessionTimeout: number; loginNotifications: boolean; };
  language: string;
  profile: { fullName: string; email: string; phone: string; department: string; };
}

const defaultSettings: SettingsData = {
  notifications: { email: true, push: true, sms: false, appointmentReminder: true, labResults: true, systemAlerts: true, marketingEmails: false },
  security: { twoFactor: true, sessionTimeout: 30, loginNotifications: true },
  language: 'en',
  profile: { fullName: 'Dr. Sheikh Sahel', email: 'admin@medpulse.com', phone: '+1-555-0000', department: 'Administration' },
};

export function SettingsOverview() {
  const { isDarkMode, setDarkMode } = useAppStore();
  const { user } = useAuth();
  const { t } = useI18n();
  const addToast = useToastStore((s) => s.addToast);
  const [saving, setSaving] = useState(false);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);

  useEffect(() => {
    async function loadSettings() {
      if (!user?.uid || !FIRESTORE_ENABLED) {
        setSettings((prev) => ({ ...prev, profile: { ...prev.profile, fullName: user?.fullName || prev.profile.fullName, email: user?.email || prev.profile.email } }));
        setLoadingSettings(false);
        return;
      }
      try {
        const db = getDb();
        if (!db) { setLoadingSettings(false); return; }
        const { getDoc, doc } = await import('firebase/firestore');
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.settings) {
            setSettings((prev) => ({
              ...prev, ...data.settings,
              notifications: { ...prev.notifications, ...data.settings.notifications },
              security: { ...prev.security, ...data.settings.security },
              profile: { fullName: user?.fullName || prev.profile.fullName, email: user?.email || prev.profile.email, phone: data.settings.profile?.phone || prev.profile.phone, department: data.settings.profile?.department || prev.profile.department },
            }));
          } else {
            setSettings((prev) => ({ ...prev, profile: { ...prev.profile, fullName: user?.fullName || prev.profile.fullName, email: user?.email || prev.profile.email } }));
          }
        }
      } catch { /* Use defaults */ }
      setLoadingSettings(false);
    }
    loadSettings();
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (user?.uid && FIRESTORE_ENABLED) {
        const db = getDb();
        if (db) {
          const { setDoc, doc } = await import('firebase/firestore');
          await setDoc(doc(db, 'users', user.uid), { settings: { notifications: settings.notifications, security: settings.security, language: settings.language }, profile: settings.profile }, { merge: true });
        }
      }
      // Audit log
      if (user) {
        const { audit } = await import('@/lib/audit-log');
        audit.settingsSaved(user.uid, user.fullName, user.role);
      }
      addToast({ type: 'success', title: t.saved, message: FIRESTORE_ENABLED ? 'Preferences saved to the cloud.' : 'Preferences saved locally.' });
    } catch {
      addToast({ type: 'error', title: 'Save failed', message: 'Could not save settings.' });
    } finally { setSaving(false); }
  };

  const toggleNotif = (key: keyof typeof settings.notifications) => {
    setSettings((prev) => ({ ...prev, notifications: { ...prev.notifications, [key]: !prev.notifications[key] } }));
  };

  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  const validateProfile = (field: string, value: string) => {
    const errors = { ...profileErrors };
    if (field === 'email') {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        errors.email = 'Please enter a valid email address';
      } else {
        delete errors.email;
      }
    }
    if (field === 'phone') {
      if (value && !/^\+?[\d\s\-()]{7,20}$/.test(value)) {
        errors.phone = 'Please enter a valid phone number';
      } else {
        delete errors.phone;
      }
    }
    setProfileErrors(errors);
  };

  const updateProfile = (field: keyof typeof settings.profile, value: string) => {
    setSettings((prev) => ({ ...prev, profile: { ...prev.profile, [field]: value } }));
    validateProfile(field, value);
  };

  if (loadingSettings) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
            <div className="h-6 w-32 bg-slate-200 dark:bg-slate-700 rounded animate-pulse mb-4" />
            <div className="space-y-3">
              <div className="h-4 w-full bg-slate-100 dark:bg-slate-700/50 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-slate-100 dark:bg-slate-700/50 rounded animate-pulse" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const notifItems = [
    { key: 'email' as const, icon: Mail, label: t.emailNotifications, desc: t.emailNotificationsDesc },
    { key: 'push' as const, icon: Smartphone, label: t.pushNotifications, desc: t.pushNotificationsDesc },
    { key: 'sms' as const, icon: Smartphone, label: t.smsAlerts, desc: t.smsAlertsDesc },
    { key: 'appointmentReminder' as const, icon: Bell, label: t.appointmentReminders, desc: t.appointmentRemindersDesc },
    { key: 'labResults' as const, icon: Mail, label: t.labResults, desc: t.labResultsDesc },
    { key: 'systemAlerts' as const, icon: Bell, label: t.systemAlerts, desc: t.systemAlertsDesc },
    { key: 'marketingEmails' as const, icon: Mail, label: t.marketingEmails, desc: t.marketingEmailsDesc },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 dark:text-slate-100">{t.settingsTitle}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.settingsDesc}</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? t.saving : t.saveChanges}
        </Button>
      </div>

      {/* Profile */}
      <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
          <User className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.profileTitle}</h3>
        </div>
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold">
              {settings.profile.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </div>
            <button className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors" aria-label="Change avatar">
              <Camera className="w-3 h-3 text-slate-600 dark:text-slate-300" />
            </button>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">{settings.profile.fullName}</p>
            <p className="text-sm text-slate-500">{settings.profile.department}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.fullName}</label>
            <Input value={settings.profile.fullName} readOnly className="bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed" title="Doctor name cannot be changed" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.email}</label>
            <Input type="email" value={settings.profile.email} onChange={(e) => updateProfile('email', e.target.value)} aria-invalid={!!profileErrors.email} aria-describedby={profileErrors.email ? 'email-error' : undefined} />
            {profileErrors.email && <p className="text-xs text-red-500" id="email-error" role="alert">{profileErrors.email}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.phone}</label>
            <Input value={settings.profile.phone} onChange={(e) => updateProfile('phone', e.target.value)} aria-invalid={!!profileErrors.phone} aria-describedby={profileErrors.phone ? 'phone-error' : undefined} />
            {profileErrors.phone && <p className="text-xs text-red-500" id="phone-error" role="alert">{profileErrors.phone}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Department</label>
            <Input value={settings.profile.department} onChange={(e) => updateProfile('department', e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Appearance */}
      <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
          <Moon className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.appearance}</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {([
            { key: 'light' as const, label: t.light, icon: Sun },
            { key: 'dark' as const, label: t.dark, icon: Moon },
            { key: 'system' as const, label: t.system, icon: Monitor },
          ] as const).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => {
                if (key === 'system') { const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches; setDarkMode(prefersDark); }
                else { setDarkMode(key === 'dark'); }
                addToast({ type: 'info', title: t.themeUpdated, message: `Switched to ${label.toLowerCase()} mode.` });
              }}
              className={cn('flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 transition-all',
                (key === 'dark' && isDarkMode) || (key === 'light' && !isDarkMode)
                  ? 'border-primary bg-primary/5 dark:bg-primary/10' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              )}
            >
              <Icon className={cn('w-5 h-5', (key === 'dark' && isDarkMode) || (key === 'light' && !isDarkMode) ? 'text-primary' : 'text-slate-500')} />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
          <Bell className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.notificationsTitle}</h3>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t.notificationsDesc}</p>
        <div className="space-y-4">
          {notifItems.map(({ key, icon: Icon, label, desc }) => (
            <div key={key} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                </div>
              </div>
              <Toggle enabled={settings.notifications[key]} onChange={() => toggleNotif(key)} />
            </div>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.securityAccess}</h3>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t.securityDesc}</p>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center"><Lock className="w-4 h-4 text-slate-500 dark:text-slate-400" /></div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{t.twoFactor}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.twoFactorDesc}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">{settings.security.twoFactor ? t.enabled : t.disabled}</Badge>
              <Toggle enabled={settings.security.twoFactor} onChange={() => setSettings((s) => ({ ...s, security: { ...s.security, twoFactor: !s.security.twoFactor } }))} />
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center"><Globe className="w-4 h-4 text-slate-500 dark:text-slate-400" /></div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{t.sessionTimeout}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.sessionTimeoutDesc}</p>
              </div>
            </div>
            <select value={settings.security.sessionTimeout} onChange={(e) => setSettings((s) => ({ ...s, security: { ...s.security, sessionTimeout: Number(e.target.value) } }))} className="h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-transparent px-2 text-sm dark:text-slate-200">
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={60}>1 hour</option>
              <option value={120}>2 hours</option>
            </select>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-700/60 flex items-center justify-center"><Bell className="w-4 h-4 text-slate-500 dark:text-slate-400" /></div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{t.loginNotifications}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.loginNotificationsDesc}</p>
              </div>
            </div>
            <Toggle enabled={settings.security.loginNotifications} onChange={() => setSettings((s) => ({ ...s, security: { ...s.security, loginNotifications: !s.security.loginNotifications } }))} />
          </div>
        </div>
      </Card>

      {/* Language */}
      <Card className="p-6 backdrop-blur-sm bg-white/80 dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
          <Globe className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.languageRegion}</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.language}</label>
            <select value={settings.language} onChange={(e) => setSettings((s) => ({ ...s, language: e.target.value }))} className="h-9 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm dark:text-slate-200">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.timezone}</label>
            <select className="h-9 w-full rounded-md border border-slate-200 dark:border-slate-700 bg-transparent px-3 text-sm dark:text-slate-200" defaultValue="America/Chicago">
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="p-6 border-red-200 dark:border-red-800/50 bg-red-50/50 dark:bg-red-900/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-red-800 dark:text-red-300">{t.dangerZone}</h3>
            <p className="text-sm text-red-600/80 dark:text-red-400/80 mt-1">{t.dangerZoneDesc}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => addToast({ type: 'info', title: t.resetPassword, message: 'Check your email for a password reset link.' })}>{t.resetPassword}</Button>
            <Button variant="destructive" size="sm" onClick={() => addToast({ type: 'error', title: t.deleteAccount, message: 'Please contact support to delete your account.' })}>{t.deleteAccount}</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
