import { useCallback, useEffect, useMemo, useState } from "react";
import { ProfileContext } from "./ProfileContext";
import {
  getSavedProfile,
  hasSavedProfile,
  PROFILE_STORAGE_KEY,
  saveProfile,
} from "../utils/profile";

export default function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(getSavedProfile);

  const updateProfile = useCallback((values) => {
    const savedProfile = saveProfile(values);
    setProfile(savedProfile);
    return savedProfile;
  }, []);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === PROFILE_STORAGE_KEY || event.key === null) {
        setProfile(getSavedProfile());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const value = useMemo(
    () => ({
      profile,
      hasProfile: hasSavedProfile(profile),
      updateProfile,
    }),
    [profile, updateProfile],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}
