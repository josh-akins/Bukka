export const SETTINGS_STORAGE_KEY = "bukka_customer_settings";

export const DEFAULT_SETTINGS = {
  orderUpdates: true,
  bookingUpdates: true,
  promotionalEmails: false,
  newsletterSubscription: false,
};

function normalizeSettings(value) {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_SETTINGS };
  }

  return Object.keys(DEFAULT_SETTINGS).reduce((settings, key) => {
    settings[key] =
      typeof value[key] === "boolean"
        ? value[key]
        : DEFAULT_SETTINGS[key];
    return settings;
  }, {});
}

export function getSavedSettings() {
  if (typeof window === "undefined") {
    return { ...DEFAULT_SETTINGS };
  }

  try {
    const storedSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    return storedSettings
      ? normalizeSettings(JSON.parse(storedSettings))
      : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(values) {
  const settings = normalizeSettings(values);

  if (typeof window === "undefined") {
    throw new Error("Settings storage is unavailable in this environment.");
  }

  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return getSavedSettings();
  } catch (error) {
    throw new Error("Your settings could not be saved. Please try again.", {
      cause: error,
    });
  }
}

export function updateSetting(settingName, value) {
  if (!Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, settingName)) {
    throw new Error("Unsupported customer setting.");
  }

  if (typeof value !== "boolean") {
    throw new Error("Customer settings must be enabled or disabled.");
  }

  return saveSettings({
    ...getSavedSettings(),
    [settingName]: value,
  });
}

export function resetSettings() {
  return saveSettings(DEFAULT_SETTINGS);
}
