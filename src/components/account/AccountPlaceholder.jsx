export default function AccountPlaceholder({
  title,
  description,
  message = "This section will be available in a future update.",
}) {
  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="account-section-heading"
    >
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
        Account
      </p>
      <h2
        id="account-section-heading"
        className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
      >
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-gray-600">{description}</p>

      <div className="mt-8 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-8 text-center">
        <p className="text-sm font-semibold text-emerald-900">{message}</p>
      </div>
    </section>
  );
}
