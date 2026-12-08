
import React, { useState } from "react";
import {
  User,
  Bell,
  Settings as SettingsIcon,
  Building2,
  ShieldCheck,
  Mail,
  MapPin,
  Globe,
  Clock,
  Palette,
  Save,
  RotateCcw,
  CheckCircle2,
  Camera,
} from "lucide-react";

const Settings = () => {
  const [profile, setProfile] = useState({
    name: "Site Administrator",
    email: "admin@quadguard.com",
    role: "Administrator",
  });

  const [site, setSite] = useState({
    name: "QuadGuard Construction Site",
    location: "Construction Project Site",
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    timeFormat: "12-hour",
    theme: "Light",
  });

  const [notifications, setNotifications] = useState({
    siteAlerts: true,
    materialAlerts: true,
    safetyAlerts: true,
    reportNotifications: true,
    systemNotifications: false,
  });

  const [saved, setSaved] = useState(false);

  const updateProfile = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const updateSite = (field, value) => {
    setSite((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const updatePreferences = (field, value) => {
    setPreferences((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const toggleNotification = (field) => {
    setNotifications((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
    setSaved(false);
  };

  const handleSave = () => {
    // Demo save action. Connect to backend/API for persistent storage.
    setSaved(true);
  };

  const handleReset = () => {
    setProfile({
      name: "Site Administrator",
      email: "admin@quadguard.com",
      role: "Administrator",
    });

    setSite({
      name: "QuadGuard Construction Site",
      location: "Construction Project Site",
    });

    setPreferences({
      language: "English",
      timeFormat: "12-hour",
      theme: "Light",
    });

    setNotifications({
      siteAlerts: true,
      materialAlerts: true,
      safetyAlerts: true,
      reportNotifications: true,
      systemNotifications: false,
    });

    setSaved(false);
  };

  const notificationOptions = [
    {
      key: "siteAlerts",
      title: "Site Progress Alerts",
      description: "Receive updates when construction progress changes.",
    },
    {
      key: "materialAlerts",
      title: "Material Alerts",
      description: "Get notified about material quantity and inspection updates.",
    },
    {
      key: "safetyAlerts",
      title: "Safety Alerts",
      description: "Receive notifications about detected site safety issues.",
    },
    {
      key: "reportNotifications",
      title: "Report Notifications",
      description: "Get notified when a new site report is available.",
    },
    {
      key: "systemNotifications",
      title: "System Notifications",
      description: "Receive system status and maintenance notifications.",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#f7f9fc] p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your account, notifications and site preferences
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
          <SettingsIcon size={17} className="text-blue-600" />
          System Configuration
        </div>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Main Settings */}
        <div className="space-y-6 xl:col-span-2">

          {/* Profile Settings */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <User size={21} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Profile Settings
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Manage your account information
                </p>
              </div>
            </div>

            <div className="p-5">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <User size={30} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    {profile.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {profile.role}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      updateProfile("name", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        updateProfile("email", e.target.value)
                      }
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    Account Role
                  </label>

                  <input
                    type="text"
                    value={profile.role}
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Notification Settings */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                <Bell size={21} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Notification Preferences
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Choose which notifications you want to receive
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 px-5">
              {notificationOptions.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-5"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[item.key]}
                    onClick={() => toggleNotification(item.key)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      notifications[item.key]
                        ? "bg-blue-600"
                        : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                        notifications[item.key]
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* System Preferences */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                <Palette size={21} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  System Preferences
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Customize your dashboard experience
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Globe size={15} />
                  Language
                </label>

                <select
                  value={preferences.language}
                  onChange={(e) =>
                    updatePreferences("language", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                >
                  <option>English</option>
                  <option>Hindi</option>
                </select>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Clock size={15} />
                  Time Format
                </label>

                <select
                  value={preferences.timeFormat}
                  onChange={(e) =>
                    updatePreferences("timeFormat", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                >
                  <option value="12-hour">12-hour (AM/PM)</option>
                  <option value="24-hour">24-hour</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Palette size={15} />
                  Dashboard Theme
                </label>

                <select
                  value={preferences.theme}
                  onChange={(e) =>
                    updatePreferences("theme", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400"
                >
                  <option>Light</option>
                  <option>Dark</option>
                </select>

                <p className="mt-2 text-xs text-slate-400">
                  Theme selection is stored in the form but does not yet change the dashboard appearance.
                </p>
              </div>
            </div>
          </section>

          {/* Site Configuration */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="rounded-xl bg-green-50 p-2.5 text-green-600">
                <Building2 size={21} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Site Configuration
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Manage construction project information
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5">

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Site Name
                </label>

                <input
                  type="text"
                  value={site.name}
                  onChange={(e) =>
                    updateSite("name", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <MapPin size={15} />
                  Project Location
                </label>

                <input
                  type="text"
                  value={site.location}
                  onChange={(e) =>
                    updateSite("location", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Side Information */}
        <div className="space-y-6">

          {/* Account Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <ShieldCheck size={21} />
              </div>

              <h2 className="text-base font-bold text-slate-800">
                Account Overview
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400">
                  Account Name
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {profile.name}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Account Type
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {profile.role}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Project
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {site.name}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-medium text-green-700">
              <CheckCircle2 size={16} />
              Account configuration available
            </div>
          </div>

          {/* Settings Information */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
            <div className="mb-3 flex items-center gap-2 text-blue-700">
              <SettingsIcon size={19} />
              <h3 className="text-sm font-bold">
                Settings Information
              </h3>
            </div>

            <p className="text-xs leading-6 text-blue-800">
              Configure your QuadGuard dashboard, manage notification
              preferences and update construction site information
              from one place.
            </p>
          </div>

          {/* Save Changes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800">
              Save Configuration
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Save your updated account, site and notification preferences.
            </p>

            <button
              type="button"
              onClick={handleSave}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Save size={17} />
              Save Changes
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Reset Settings
            </button>

            {saved && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-xs font-medium text-green-700">
                <CheckCircle2 size={16} />
                Settings saved for this session.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-7 flex flex-col gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          QuadGuard Construction Site Monitoring
        </p>

        <p className="text-xs text-slate-400">
          Settings Configuration
        </p>
      </div>
    </div>
  );
};

export default Settings;
