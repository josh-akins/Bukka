import { useContext } from "react";
import { ProfileContext } from "../context/ProfileContext";

export default function useProfile() {
  const profile = useContext(ProfileContext);

  if (!profile) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }

  return profile;
}
