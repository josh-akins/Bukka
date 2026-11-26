import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import Container from "../components/SectionContainer";
import {
  ACCOUNT_LOGOUT_ITEM,
  ACCOUNT_NAV_ITEMS,
} from "../components/account/accountNavigation";

function accountLinkClass({ isActive }) {
  return [
    "inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors lg:w-full",
    isActive
      ? "bg-emerald-800 text-white shadow-sm"
      : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-900",
  ].join(" ");
}

export default function AccountLayout() {
  const [logoutMessage, setLogoutMessage] = useState("");

  const handleLogoutPlaceholder = () => {
    setLogoutMessage(
      "Logout will be available when authentication is connected.",
    );
  };

  return (
    <section className="bg-gray-50 py-10 sm:py-14 md:py-16">
      <Container>
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            My account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-emerald-950 sm:text-4xl">
            Account dashboard
          </h1>
          <p className="mt-3 text-gray-600">
            Manage your Bukka profile and account preferences.
          </p>
        </div>

        <div className="mt-8 grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
          <aside className="min-w-0 rounded-2xl border border-gray-100 bg-white p-2 shadow-sm sm:p-3">
            <nav
              aria-label="Account navigation"
              className="flex min-w-0 gap-1 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0"
            >
              {ACCOUNT_NAV_ITEMS.map(({ label, to, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={
                    to !== "/account/orders" && to !== "/account/bookings"
                  }
                  className={accountLinkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogoutPlaceholder}
                className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-gray-600 transition-colors hover:bg-red-50 hover:text-red-800 lg:w-full"
                title="Logout will be available when authentication is connected"
              >
                <ACCOUNT_LOGOUT_ITEM.Icon
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{ACCOUNT_LOGOUT_ITEM.label}</span>
              </button>
            </nav>
            {logoutMessage && (
              <p className="px-3 pt-3 text-xs leading-relaxed text-gray-500" role="status">
                {logoutMessage}
              </p>
            )}
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </Container>
    </section>
  );
}
