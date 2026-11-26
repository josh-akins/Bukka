import { useState } from "react";
import AccountAvatar from "../../components/account/AccountAvatar";
import useProfile from "../../hooks/useProfile";
import { validateProfile } from "../../utils/profile";

function FieldError({ id, message }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-red-700" role="alert">
      {message}
    </p>
  );
}

function getInputClassName(hasError) {
  return [
    "mt-2 min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100",
    hasError ? "border-red-400" : "border-gray-200",
  ].join(" ");
}

function formatUpdatedAt(updatedAt) {
  if (!updatedAt) {
    return null;
  }

  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ProfilePage() {
  const { profile, hasProfile, updateProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(!hasProfile);
  const [formValues, setFormValues] = useState(profile);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: "",
    }));
    setFeedback(null);
  };

  const handleEdit = () => {
    setFormValues(profile);
    setErrors({});
    setFeedback(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormValues(profile);
    setErrors({});
    setFeedback(null);
    setIsEditing(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateProfile(formValues);

    setErrors(nextErrors);
    setFeedback(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    try {
      const savedProfile = updateProfile(formValues);
      setFormValues(savedProfile);
      setFeedback({
        type: "success",
        message: "Profile updated successfully.",
      });
      setIsEditing(false);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "The profile could not be saved. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updatedAtLabel = formatUpdatedAt(profile.updatedAt);

  if (!isEditing) {
    return (
      <section
        className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
        aria-labelledby="profile-heading"
      >
        <div className="flex flex-col gap-5 border-b border-gray-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <AccountAvatar name={profile.fullName} size="large" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
                Account
              </p>
              <h2
                id="profile-heading"
                className="mt-1 text-2xl font-bold text-emerald-950"
              >
                Profile
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
          >
            Edit profile
          </button>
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
          >
            {feedback.message}
          </p>
        )}

        {hasProfile ? (
          <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-gray-500">Full name</dt>
              <dd className="mt-1 break-words text-gray-900">
                {profile.fullName}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-500">Email address</dt>
              <dd className="mt-1 break-words text-gray-900">
                {profile.email}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-gray-500">Phone number</dt>
              <dd className="mt-1 break-words text-gray-900">
                {profile.phone}
              </dd>
            </div>
            {updatedAtLabel && (
              <div>
                <dt className="font-semibold text-gray-500">Last updated</dt>
                <dd className="mt-1 break-words text-gray-900">
                  {updatedAtLabel}
                </dd>
              </div>
            )}
          </dl>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-8 text-center">
            <h3 className="text-lg font-bold text-emerald-950">
              Complete your profile
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Add your name, email and phone number so your account details are
              ready for future Bukka features.
            </p>
            <button
              type="button"
              onClick={handleEdit}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-800 px-5 text-sm font-bold text-emerald-900 transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Add profile details
            </button>
          </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-gray-500">
          Profile details are stored locally in this browser for this demo.
        </p>
      </section>
    );
  }

  const getFieldProps = (name) => ({
    id: name,
    name,
    value: formValues[name],
    onChange: handleChange,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? name + "-error" : undefined,
    className: getInputClassName(Boolean(errors[name])),
  });

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="profile-form-heading"
    >
      <div className="border-b border-gray-100 pb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Account
        </p>
        <h2
          id="profile-form-heading"
          className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
        >
          {hasProfile ? "Edit profile" : "Set up your profile"}
        </h2>
        <p className="mt-3 max-w-2xl text-gray-600">
          Keep your basic contact details ready for future Bukka experiences.
        </p>
      </div>

      {feedback?.type === "error" && (
        <p
          className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          role="alert"
        >
          {feedback.message}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="fullName"
            className="text-sm font-semibold text-gray-800"
          >
            Full name
          </label>
          <input
            {...getFieldProps("fullName")}
            type="text"
            required
            autoComplete="name"
            placeholder="e.g. Amaka Okafor"
          />
          <FieldError id="fullName-error" message={errors.fullName} />
        </div>

        <div>
          <label
            htmlFor="email"
            className="text-sm font-semibold text-gray-800"
          >
            Email address
          </label>
          <input
            {...getFieldProps("email")}
            type="email"
            required
            autoComplete="email"
            placeholder="e.g. amaka@example.com"
          />
          <FieldError id="email-error" message={errors.email} />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="text-sm font-semibold text-gray-800"
          >
            Phone number
          </label>
          <input
            {...getFieldProps("phone")}
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="e.g. 0801 234 5678"
          />
          <FieldError id="phone-error" message={errors.phone} />
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSaving}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-gray-300 px-5 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {isSaving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>

      <p className="mt-6 text-xs leading-relaxed text-gray-500">
        Profile details are stored locally in this browser for this demo.
      </p>
    </section>
  );
}
