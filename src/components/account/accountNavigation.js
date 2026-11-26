import {
  CalendarDays,
  Heart,
  LogOut,
  MapPin,
  Package,
  Settings,
  UserRound,
} from "lucide-react";

export const ACCOUNT_NAV_ITEMS = [
  { label: "Profile", to: "/account/profile", Icon: UserRound },
  { label: "Orders", to: "/account/orders", Icon: Package },
  { label: "Wishlist", to: "/account/wishlist", Icon: Heart },
  { label: "Bookings", to: "/account/bookings", Icon: CalendarDays },
  { label: "Addresses", to: "/account/addresses", Icon: MapPin },
  { label: "Settings", to: "/account/settings", Icon: Settings },
];

export const ACCOUNT_LOGOUT_ITEM = {
  label: "Logout",
  Icon: LogOut,
};
