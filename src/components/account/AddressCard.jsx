import { MapPin, Pencil, Phone, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import AddressDeleteDialog from "./AddressDeleteDialog";

export default function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const titleId = "delete-address-" + address.addressId;

  const handleDelete = () => {
    setIsDeleting(true);
    setActionError("");

    try {
      onDelete(address.addressId);
      setShowDeleteDialog(false);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "The address could not be deleted. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSetDefault = () => {
    setActionError("");

    try {
      onSetDefault(address.addressId);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "The default address could not be updated. Please try again.",
      );
    }
  };

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="break-words text-xl font-bold text-emerald-950">
              {address.label}
            </h2>
            {address.isDefault && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <Star className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                Default
              </span>
            )}
          </div>
          <p className="mt-2 break-words text-sm font-semibold text-gray-800">
            {address.recipientName}
          </p>
          <p className="mt-1 inline-flex items-center gap-2 text-sm text-gray-600">
            <Phone className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            {address.phone}
          </p>
        </div>
        <MapPin className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
      </div>

      <address className="mt-5 space-y-1 text-sm not-italic text-gray-900">
        <p>{address.addressLine1}</p>
        {address.addressLine2 && <p>{address.addressLine2}</p>}
        <p>
          {address.city}, {address.state}
        </p>
        {address.landmark && (
          <p className="pt-3 text-gray-600">
            <span className="font-semibold text-gray-800">Landmark:</span>{" "}
            {address.landmark}
          </p>
        )}
        {address.deliveryInstructions && (
          <p className="pt-1 text-gray-600">
            <span className="font-semibold text-gray-800">Instructions:</span>{" "}
            {address.deliveryInstructions}
          </p>
        )}
      </address>

      {actionError && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800" role="alert">
          {actionError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => onEdit(address)}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-gray-300 px-4 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit
        </button>
        {!address.isDefault && (
          <button
            type="button"
            onClick={handleSetDefault}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-emerald-200 px-4 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2"
          >
            <Star className="h-4 w-4" aria-hidden="true" />
            Set as default
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setActionError("");
            setShowDeleteDialog(true);
          }}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-red-200 px-4 text-sm font-bold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </button>
      </div>

      {showDeleteDialog && (
        <AddressDeleteDialog
          addressLabel={address.label}
          titleId={titleId}
          isDeleting={isDeleting}
          error={actionError}
          onClose={() => setShowDeleteDialog(false)}
          onConfirm={handleDelete}
        />
      )}
    </article>
  );
}
