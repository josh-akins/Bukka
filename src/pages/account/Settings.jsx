import {
  Bell,
  CalendarDays,
  Lock,
  Mail,
  Monitor,
  Newspaper,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import SettingsResetDialog from "../../components/account/SettingsResetDialog";
import {
  getSavedSettings,
  resetSettings,
  SETTINGS_STORAGE_KEY,
  updateSetting,
} from "../../utils/settings";

const SETTINGS_TABS = [
  { id: "communication", label: "Communication" },
  { id: "security", label: "Security" },
];

function PreferenceRow({
  id,
  icon: Icon,
  label,
  description,
  checked,
  onChange,
}) {
  const labelId = id + "-label";
  const descriptionId = id + "-description";

  return (
    <div className="flex flex-col gap-4 border-b border-gray-100 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p id={labelId} className="font-bold text-gray-900">
            {label}
          </p>
          <p id={descriptionId} className="mt-1 text-sm leading-relaxed text-gray-600">
            {description}
          </p>
        </div>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        onClick={onChange}
        className={[
          "inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border px-2 py-1 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 sm:self-auto",
          checked ? "flex-row-reverse" : "flex-row",
          checked
            ? "border-emerald-800 bg-emerald-800 text-white"
            : "border-gray-300 bg-gray-50 text-gray-600",
        ].join(" ")}
      >
        <span
          className="h-7 w-7 rounded-full bg-white shadow-sm"
          aria-hidden="true"
        />
        <span className="w-7 text-center">{checked ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

function SecurityInfoCard({ icon: Icon, title, description }) {
  return (
    <article className="rounded-2xl border border-gray-100 p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-emerald-950">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>
          <p className="mt-4 inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
            Not available in this demo
          </p>
        </div>
      </div>
    </article>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState(getSavedSettings);
  const [activeTab, setActiveTab] = useState("communication");
  const [feedback, setFeedback] = useState(null);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState("");
  const tabRefs = useRef({});

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === SETTINGS_STORAGE_KEY || event.key === null) {
        setSettings(getSavedSettings());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleToggle = (settingName, label) => {
    try {
      const nextSettings = updateSetting(settingName, !settings[settingName]);
      setSettings(nextSettings);
      setFeedback({
        type: "success",
        message: `${label} preference updated.`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Your settings could not be saved. Please try again.",
      });
    }
  };

  const handleReset = () => {
    setIsResetting(true);
    setResetError("");

    try {
      const defaults = resetSettings();
      setSettings(defaults);
      setFeedback({
        type: "success",
        message: "Preferences reset to defaults.",
      });
      setShowResetDialog(false);
    } catch (error) {
      setResetError(
        error instanceof Error
          ? error.message
          : "Your settings could not be reset. Please try again.",
      );
    } finally {
      setIsResetting(false);
    }
  };

  const handleTabKeyDown = (event) => {
    const currentIndex = SETTINGS_TABS.findIndex((tab) => tab.id === activeTab);
    let nextIndex;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % SETTINGS_TABS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + SETTINGS_TABS.length) % SETTINGS_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = SETTINGS_TABS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = SETTINGS_TABS[nextIndex].id;
    setActiveTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="settings-heading"
    >
      <div className="border-b border-gray-100 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Account
        </p>
        <h1
          id="settings-heading"
          className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
        >
          Settings
        </h1>
        <p className="mt-3 max-w-2xl text-gray-600">
          Manage communication preferences and review account security information.
        </p>
      </div>

      {feedback && (
        <p
          className={[
            "mt-5 rounded-xl px-4 py-3 text-sm font-medium",
            feedback.type === "error"
              ? "bg-red-50 text-red-800"
              : "bg-emerald-50 text-emerald-800",
          ].join(" ")}
          role="status"
          aria-live="polite"
        >
          {feedback.message}
        </p>
      )}

      <div className="mt-6">
        <div
          className="grid grid-cols-2 rounded-xl bg-gray-100 p-1"
          role="tablist"
          aria-label="Settings sections"
        >
          {SETTINGS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[tab.id] = element;
                }}
                id={`${tab.id}-tab`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${tab.id}-panel`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={handleTabKeyDown}
                className={[
                  "min-h-11 rounded-lg px-4 py-2 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2",
                  isActive
                    ? "bg-white text-emerald-900 shadow-sm"
                    : "text-gray-600 hover:text-emerald-900",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "communication" && (
          <div
            id="communication-panel"
            role="tabpanel"
            aria-labelledby="communication-tab"
            tabIndex={0}
            className="mt-6 space-y-6 outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            <section
              className="rounded-2xl border border-gray-100 p-5 sm:p-6"
              aria-labelledby="order-notifications-heading"
            >
              <div className="border-b border-gray-100 pb-4">
                <h2 id="order-notifications-heading" className="text-xl font-bold text-emerald-950">
                  Order Notifications
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">
                  Choose which order and table booking updates you would like to receive when communication features are connected.
                </p>
              </div>
              <div>
                <PreferenceRow
                  id="order-updates"
                  icon={Bell}
                  label="Order updates"
                  description="Keep up with progress and changes to your Bukka orders."
                  checked={settings.orderUpdates}
                  onChange={() => handleToggle("orderUpdates", "Order updates")}
                />
                <PreferenceRow
                  id="booking-updates"
                  icon={CalendarDays}
                  label="Booking updates"
                  description="Receive updates about your saved table booking requests."
                  checked={settings.bookingUpdates}
                  onChange={() => handleToggle("bookingUpdates", "Booking updates")}
                />
              </div>
            </section>

            <section
              className="rounded-2xl border border-gray-100 p-5 sm:p-6"
              aria-labelledby="communication-preferences-heading"
            >
              <div className="border-b border-gray-100 pb-4">
                <h2
                  id="communication-preferences-heading"
                  className="text-xl font-bold text-emerald-950"
                >
                  Communication Preferences
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">
                  Control optional Bukka communications separately from updates about activity you start.
                </p>
              </div>
              <div>
                <PreferenceRow
                  id="promotional-emails"
                  icon={Mail}
                  label="Promotional emails"
                  description="Hear about special offers and occasional promotions."
                  checked={settings.promotionalEmails}
                  onChange={() => handleToggle("promotionalEmails", "Promotional emails")}
                />
                <PreferenceRow
                  id="newsletter-subscription"
                  icon={Newspaper}
                  label="Newsletter subscription"
                  description="Receive Bukka news, food inspiration and menu highlights."
                  checked={settings.newsletterSubscription}
                  onChange={() => handleToggle("newsletterSubscription", "Newsletter subscription")}
                />
              </div>
            </section>

            <section
              className="rounded-2xl border border-gray-100 p-5 sm:p-6"
              aria-labelledby="reset-preferences-heading"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div>
                  <h2 id="reset-preferences-heading" className="text-lg font-bold text-emerald-950">
                    Reset communication preferences
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">
                    Return the four communication preferences to their original defaults. Other account data is not changed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResetError("");
                    setShowResetDialog(true);
                  }}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset to defaults
                </button>
              </div>
            </section>

            <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
              These are frontend demo preferences stored in this browser. No emails or notifications are sent yet.
            </p>
          </div>
        )}

        {activeTab === "security" && (
          <div
            id="security-panel"
            role="tabpanel"
            aria-labelledby="security-tab"
            tabIndex={0}
            className="mt-6 space-y-4 outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            <div className="rounded-2xl bg-emerald-50 px-5 py-4 text-sm leading-relaxed text-emerald-950 sm:px-6">
              Security controls are informational for now. Authentication and backend account security will be added in a future release.
            </div>
            <SecurityInfoCard
              icon={Lock}
              title="Change password"
              description="Password management will become available when authentication is implemented for Bukka accounts."
            />
            <SecurityInfoCard
              icon={Monitor}
              title="Active sessions and devices"
              description="Viewing and signing out of active sessions or devices is currently unavailable in this frontend-only demo."
            />
            <SecurityInfoCard
              icon={Trash2}
              title="Account deletion"
              description="Permanent account deletion will be available after authentication and backend integration are in place."
            />
          </div>
        )}
      </div>

      {showResetDialog && (
        <SettingsResetDialog
          titleId="reset-settings-dialog-heading"
          isResetting={isResetting}
          error={resetError}
          onClose={() => setShowResetDialog(false)}
          onConfirm={handleReset}
        />
      )}
    </section>
  );
}
