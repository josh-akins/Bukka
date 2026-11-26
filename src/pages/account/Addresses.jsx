import { Plus, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import AddressCard from "../../components/account/AddressCard";
import AddressForm from "../../components/account/AddressForm";
import {
  addAddress,
  ADDRESS_STORAGE_KEY,
  deleteAddress,
  getSavedAddresses,
  setDefaultAddress,
  updateAddress,
} from "../../utils/address";

function EmptyAddressesState({ onAdd }) {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center sm:px-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-emerald-800 shadow-sm">
        <MapPin className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-5 text-2xl font-bold text-emerald-950">No saved addresses</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gray-600">
        Save a delivery location so it is ready when you check out your next Bukka order.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add address
      </button>
    </div>
  );
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState(getSavedAddresses);
  const [formAddress, setFormAddress] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === ADDRESS_STORAGE_KEY || event.key === null) {
        setAddresses(getSavedAddresses());
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleSave = (values) => {
    const savedAddress = formAddress?.addressId
      ? updateAddress(formAddress.addressId, values)
      : addAddress(values);

    setAddresses(getSavedAddresses());
    setFormAddress(null);
    setFeedback(
      formAddress?.addressId
        ? `${savedAddress.label} address updated successfully.`
        : `${savedAddress.label} address saved successfully.`,
    );
  };

  const handleDelete = (addressId) => {
    const deletedAddress = addresses.find((address) => address.addressId === addressId);
    const nextAddresses = deleteAddress(addressId);
    setAddresses(nextAddresses);
    setFeedback(
      deletedAddress
        ? `${deletedAddress.label} address deleted.`
        : "Address deleted.",
    );
  };

  const handleSetDefault = (addressId) => {
    const defaultAddress = setDefaultAddress(addressId);
    setAddresses(getSavedAddresses());
    setFeedback(`${defaultAddress.label} is now your default address.`);
  };

  const openAddForm = () => {
    setFeedback("");
    setFormAddress({ addressId: "" });
  };

  const openEditForm = (address) => {
    setFeedback("");
    setFormAddress(address);
  };

  return (
    <section
      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      aria-labelledby="addresses-heading"
    >
      <div className="flex flex-col gap-5 border-b border-gray-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Account
          </p>
          <h1
            id="addresses-heading"
            className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl"
          >
            Saved Addresses
          </h1>
          <p className="mt-3 max-w-2xl text-gray-600">
            Manage your delivery locations and choose the address you use most often.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#083324] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0c4a35] focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add address
        </button>
      </div>

      {feedback && (
        <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
          {feedback}
        </p>
      )}

      {addresses.length === 0 ? (
        <div className="mt-6">
          <EmptyAddressesState onAdd={openAddForm} />
        </div>
      ) : (
        <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-2">
          {addresses.map((address) => (
            <AddressCard
              key={address.addressId}
              address={address}
              onEdit={openEditForm}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      {formAddress && (
        <AddressForm
          key={formAddress.addressId || "new-address"}
          address={formAddress.addressId ? formAddress : null}
          onCancel={() => setFormAddress(null)}
          onSave={handleSave}
        />
      )}
    </section>
  );
}
