export const PROFILE_STORAGE_KEY = "bukka_customer_profile";

const EMPTY_PROFILE = {
  fullName: "",
  email: "",
  phone: "",
  updatedAt: null,
};

function normalizeProfile(value) {
  if (!value || typeof value !== "object") {
    return { ...EMPTY_PROFILE };
  }

  return {
    fullName: typeof value.fullName === "string" ? value.fullName : "",
    email: typeof value.email === "string" ? value.email : "",
    phone: typeof value.phone === "string" ? value.phone : "",
    updatedAt:
      typeof value.updatedAt === "string" &&
      !Number.isNaN(Date.parse(value.updatedAt))
        ? value.updatedAt
        : null,
  };
}

export function getSavedProfile() {
  if (typeof window === "undefined") {
    return { ...EMPTY_PROFILE };
  }

  try {
    const storedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    return storedProfile
      ? normalizeProfile(JSON.parse(storedProfile))
      : { ...EMPTY_PROFILE };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export function saveProfile(values) {
  const profile = {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window === "undefined") {
    throw new Error("Profile storage is unavailable in this environment.");
  }

  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    const savedProfile = getSavedProfile();

    if (
      savedProfile.fullName !== profile.fullName ||
      savedProfile.email !== profile.email ||
      savedProfile.phone !== profile.phone ||
      savedProfile.updatedAt !== profile.updatedAt
    ) {
      throw new Error("The profile could not be verified after saving.");
    }

    return savedProfile;
  } catch (error) {
    if (error instanceof Error && error.message.includes("profile")) {
      throw error;
    }

    throw new Error("The profile could not be saved. Please try again.", {
      cause: error,
    });
  }
}

export function hasSavedProfile(profile) {
  return Boolean(profile.fullName && profile.email && profile.phone);
}

export function validateProfile(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Enter your phone number.";
  }

  return errors;
}
