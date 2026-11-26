import { useEffect, useRef, useState } from "react";
import SearchBar from "./SearchBar";
import { ChevronDown, Menu, ShoppingCartIcon, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ACCOUNT_LOGOUT_ITEM,
  ACCOUNT_NAV_ITEMS,
} from "./account/accountNavigation";
import AccountAvatar from "./account/AccountAvatar";
import useCart from "../hooks/useCart";
import useProfile from "../hooks/useProfile";

const PRIMARY_NAV_ITEMS = [
  { label: "Home", to: "/" },
  { label: "Menu", to: "/menu" },
  { label: "Chef's Specials", to: "/chefs-specials" },
  { label: "About Us", to: "/about" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { totalQuantity } = useCart();
  const { profile } = useProfile();
  const accountMenuRef = useRef(null);
  const accountTriggerRef = useRef(null);
  const accountMenuItemRefs = useRef([]);
  const mobileMenuRef = useRef(null);
  const mobileMenuTriggerRef = useRef(null);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const normalizedQuery = searchQuery.trim();

    navigate(
      normalizedQuery
        ? `/menu?search=${encodeURIComponent(normalizedQuery)}`
        : "/menu",
    );
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isAccountOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };
    const handleFocusIn = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsAccountOpen(false);
        accountTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAccountOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (
        !mobileMenuRef.current?.contains(event.target) &&
        !mobileMenuTriggerRef.current?.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        mobileMenuTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const handleAccountTriggerKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsAccountOpen(true);
      window.requestAnimationFrame(() => {
        accountMenuItemRefs.current[0]?.focus();
      });
    }
  };

  const closeAccountMenu = () => {
    setIsAccountOpen(false);
  };

  return (
    <nav
      className={`sticky top-0 z-50 transition-transform duration-300 ease-in-out ${
        isScrolled ? "-translate-y-1" : "translate-y-0"
      }`}
    >
      <div className="max-w-[100rem] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex items-center gap-2 py-1.5 md:bg-white md:px-3.5 md:rounded-full cursor-pointer">
            <img
              src="/images/secondarylogo-128.png"
              alt="logo"
              width={40}
              height={40}
              decoding="async"
            />
            <span className="hidden md:block text-3xl text-emerald-950 font-sans font-bold">
              bukka
            </span>
          </div>
        </Link>
        <div className="hidden min-w-0 items-center gap-4 lg:flex">
          <form
            onSubmit={handleSearchSubmit}
            aria-label="Search the menu"
            className="w-full max-w-xs"
          >
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search dishes..."
              ariaLabel="Search dishes"
            />
          </form>
          <nav
            className="flex items-center gap-3 whitespace-nowrap text-sm font-medium font-sans"
            aria-label="Primary navigation"
          >
            {PRIMARY_NAV_ITEMS.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  [
                    "rounded-lg px-1.5 py-2 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2",
                    isActive
                      ? "text-emerald-900"
                      : "text-gray-600 hover:text-[#083324]",
                  ].join(" ")
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/menu"
            className="hidden shrink-0 whitespace-nowrap lg:flex text-xs md:text-sm items-center text-emerald-800 border border-emerald-800 px-2 py-1.5 rounded-full cursor-pointer hover:bg-emerald-800 hover:text-white transition-all duration-200"
          >
            Get Started
          </Link>
          <Link
            to="/cart"
            className="relative inline-flex rounded-full p-2 transition-colors hover:bg-emerald-500/10 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            aria-label={`Cart contains ${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`}
            title="View cart"
          >
            <ShoppingCartIcon className="w-5 h-5 text-emerald-700 shrink-0" />
            {totalQuantity > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-800 px-1 text-[10px] font-bold text-white">
                {totalQuantity > 99 ? "99+" : totalQuantity}
              </span>
            )}
          </Link>
          <div ref={accountMenuRef} className="relative">
            <button
              ref={accountTriggerRef}
              type="button"
              onClick={() => setIsAccountOpen((isOpen) => !isOpen)}
              onKeyDown={handleAccountTriggerKeyDown}
              className="inline-flex max-h-8 items-center gap-1 rounded-full px-1 text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
              aria-label="Open account menu"
              aria-haspopup="menu"
              aria-expanded={isAccountOpen}
            >
              <AccountAvatar name={profile.fullName} />
              <span className="md:hidden px-1 text-sm font-semibold lg:inline">
                Account
              </span>
              <ChevronDown
                className={[
                  "h-4 w-4 transition-transform",
                  isAccountOpen ? "rotate-180" : "",
                ].join(" ")}
                aria-hidden="true"
              />
            </button>

            {isAccountOpen && (
              <div
                className="absolute right-0 top-full z-[60] mt-2 w-64 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl"
                role="menu"
                aria-label="Account menu"
              >
                {ACCOUNT_NAV_ITEMS.map(({ label, to, Icon }, index) => (
                  <NavLink
                    key={to}
                    to={to}
                    end
                    role="menuitem"
                    ref={(element) => {
                      accountMenuItemRefs.current[index] = element;
                    }}
                    onClick={closeAccountMenu}
                    className={({ isActive }) =>
                      [
                        "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
                        isActive
                          ? "bg-emerald-50 text-emerald-900"
                          : "text-gray-700 hover:bg-gray-50 hover:text-emerald-900",
                      ].join(" ")
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </NavLink>
                ))}
                <button
                  type="button"
                  role="menuitem"
                  onClick={closeAccountMenu}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-gray-700 transition-colors hover:bg-red-50 hover:text-red-800"
                  title="Logout will be available when authentication is connected"
                >
                  <ACCOUNT_LOGOUT_ITEM.Icon
                    className="h-4 w-4"
                    aria-hidden="true"
                  />
                  {ACCOUNT_LOGOUT_ITEM.label}
                </button>
              </div>
            )}
          </div>
          <button
            ref={mobileMenuTriggerRef}
            type="button"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-emerald-900 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 lg:hidden"
            aria-label={
              isMobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-navigation"
          className="border-t border-emerald-50 bg-white shadow-lg lg:hidden"
        >
          <div className="mx-auto max-w-[100rem] px-4 py-4 sm:px-6">
            <form
              onSubmit={handleSearchSubmit}
              aria-label="Search the menu"
              className="mb-4"
            >
              <SearchBar
                id="mobile-menu-search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search dishes..."
                ariaLabel="Search dishes"
              />
            </form>

            <nav aria-label="Mobile primary navigation">
              <div className="grid gap-1 sm:grid-cols-2">
                {PRIMARY_NAV_ITEMS.map(({ label, to }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      [
                        "flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2",
                        isActive
                          ? "bg-emerald-50 text-emerald-900"
                          : "text-gray-700 hover:bg-gray-50 hover:text-emerald-900",
                      ].join(" ")
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
            </nav>
            <Link
              to="/menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
