import { UserRound } from "lucide-react";
import { useState } from "react";

function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export default function AccountAvatar({
  imageSrc = null,
  name = "",
  size = "default",
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const isLarge = size === "large";
  const sizeClass = isLarge ? "h-20 w-20" : "h-9 w-9";
  const iconSizeClass = isLarge ? "h-9 w-9" : "h-5 w-5";
  const initials = getInitials(name);

  if (imageSrc && !imageFailed) {
    return (
      <img
        src={imageSrc}
        alt=""
        onError={() => setImageFailed(true)}
        className={[sizeClass, "rounded-full object-cover"].join(" ")}
      />
    );
  }

  return (
    <span
      className={[
        sizeClass,
        "inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-800",
        isLarge ? "text-2xl" : "text-xs",
      ].join(" ")}
      aria-label={
        initials ? "Avatar for " + name : "Default account avatar"
      }
    >
      {initials || <UserRound className={iconSizeClass} aria-hidden="true" />}
    </span>
  );
}
