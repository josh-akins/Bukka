import { getRandomCharacters } from "./random.js";

export const ADDRESS_STORAGE_KEY = "bukka_addresses";

function isIsoTimestamp(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function getText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, "");
}

function isValidNigerianPhone(phone) {
  const normalizedPhone = normalizePhone(phone);
  return /^(0[789]\d{9}|\+?234[789]\d{9})$/.test(normalizedPhone);
}

function normalizeAddress(value) {
  if (
    !value ||
    typeof value !== "object" ||
    typeof value.addressId !== "string" ||
    !value.addressId.trim() ||
    !isIsoTimestamp(value.createdAt) ||
    !isIsoTimestamp(value.updatedAt) ||
    !getText(value.label) ||
    !getText(value.recipientName) ||
    !isValidNigerianPhone(getText(value.phone)) ||
    !getText(value.addressLine1) ||
    !getText(value.city) ||
    !getText(value.state)
  ) {
    return null;
  }

  return {
    addressId: value.addressId,
    label: getText(value.label),
    recipientName: getText(value.recipientName),
    phone: getText(value.phone),
    addressLine1: getText(value.addressLine1),
    addressLine2: getText(value.addressLine2),
    city: getText(value.city),
    state: getText(value.state),
    landmark: getText(value.landmark),
    deliveryInstructions: getText(value.deliveryInstructions),
    isDefault: value.isDefault === true,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

function getUniqueAddresses(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenIds = new Set();
  return value.reduce((addresses, candidate) => {
    const address = normalizeAddress(candidate);

    if (!address || seenIds.has(address.addressId)) {
      return addresses;
    }

    seenIds.add(address.addressId);
    addresses.push(address);
    return addresses;
  }, []);
}

function ensureSingleDefault(addresses, preferredAddressId = null) {
  if (addresses.length === 0) {
    return [];
  }

  const selectedDefaultId = preferredAddressId
    ? addresses.some((address) => address.addressId === preferredAddressId)
      ? preferredAddressId
      : null
    : addresses.find((address) => address.isDefault)?.addressId ?? null;

  if (!selectedDefaultId) {
    return addresses;
  }

  return addresses.map((address) => ({
    ...address,
    isDefault: address.addressId === selectedDefaultId,
  }));
}

function persistAddresses(addresses) {
  if (typeof window === "undefined") {
    throw new Error("Address storage is unavailable in this environment.");
  }

  try {
    window.localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(addresses));
  } catch (error) {
    throw new Error("The address could not be saved. Please try again.", {
      cause: error,
    });
  }
}

export function validateAddress(values = {}) {
  const errors = {};
  const label = getText(values.label);
  const recipientName = getText(values.recipientName);
  const phone = getText(values.phone);
  const addressLine1 = getText(values.addressLine1);
  const city = getText(values.city);
  const state = getText(values.state);

  if (!label) {
    errors.label = "Enter a label for this address.";
  }

  if (!recipientName) {
    errors.recipientName = "Enter the recipient's name.";
  }

  if (!phone) {
    errors.phone = "Enter a phone number.";
  } else if (!isValidNigerianPhone(phone)) {
    errors.phone = "Enter a valid Nigerian mobile number, such as 08012345678.";
  }

  if (!addressLine1) {
    errors.addressLine1 = "Enter the street address.";
  }

  if (!city) {
    errors.city = "Enter the city or area.";
  }

  if (!state) {
    errors.state = "Select a state.";
  }

  return errors;
}

export function getSavedAddresses() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const storedAddresses = window.localStorage.getItem(ADDRESS_STORAGE_KEY);
    const parsedAddresses = storedAddresses ? JSON.parse(storedAddresses) : [];
    return ensureSingleDefault(getUniqueAddresses(parsedAddresses));
  } catch {
    return [];
  }
}

export function getAddressById(addressId) {
  if (typeof addressId !== "string") {
    return null;
  }

  return (
    getSavedAddresses().find((address) => address.addressId === addressId) ?? null
  );
}

export function getDefaultAddress() {
  return getSavedAddresses().find((address) => address.isDefault) ?? null;
}

export function addAddress(values = {}) {
  const errors = validateAddress(values);

  if (Object.keys(errors).length > 0) {
    throw new Error("Please complete the required address fields.");
  }

  const now = new Date().toISOString();
  const address = normalizeAddress({
    addressId: "address-" + String(Date.now()) + "-" + getRandomCharacters(8),
    label: values.label,
    recipientName: values.recipientName,
    phone: values.phone,
    addressLine1: values.addressLine1,
    addressLine2: values.addressLine2,
    city: values.city,
    state: values.state,
    landmark: values.landmark,
    deliveryInstructions: values.deliveryInstructions,
    isDefault: values.isDefault === true,
    createdAt: now,
    updatedAt: now,
  });
  const existingAddresses = getSavedAddresses();
  const shouldBeDefault =
    existingAddresses.length === 0
      ? values.isDefault !== false
      : address.isDefault;
  const nextAddresses = ensureSingleDefault(
    [...existingAddresses, { ...address, isDefault: shouldBeDefault }],
    shouldBeDefault ? address.addressId : null,
  );

  persistAddresses(nextAddresses);
  return getAddressById(address.addressId);
}

export function updateAddress(addressId, values = {}) {
  const existingAddresses = getSavedAddresses();
  const existingAddress = existingAddresses.find(
    (address) => address.addressId === addressId,
  );

  if (!existingAddress) {
    throw new Error("The address could not be found.");
  }

  const errors = validateAddress(values);
  if (Object.keys(errors).length > 0) {
    throw new Error("Please complete the required address fields.");
  }

  const updatedAddress = normalizeAddress({
    ...existingAddress,
    label: values.label,
    recipientName: values.recipientName,
    phone: values.phone,
    addressLine1: values.addressLine1,
    addressLine2: values.addressLine2,
    city: values.city,
    state: values.state,
    landmark: values.landmark,
    deliveryInstructions: values.deliveryInstructions,
    isDefault: values.isDefault === true,
    updatedAt: new Date().toISOString(),
  });
  let nextAddresses = existingAddresses.map((address) =>
    address.addressId === addressId ? updatedAddress : address,
  );

  if (updatedAddress.isDefault) {
    nextAddresses = ensureSingleDefault(nextAddresses, addressId);
  } else if (existingAddress.isDefault) {
    const replacement = nextAddresses.find(
      (address) => address.addressId !== addressId,
    );
    nextAddresses = replacement
      ? ensureSingleDefault(nextAddresses, replacement.addressId)
      : ensureSingleDefault(nextAddresses, addressId);
  }

  persistAddresses(nextAddresses);
  return getAddressById(addressId);
}

export function deleteAddress(addressId) {
  const existingAddresses = getSavedAddresses();
  const address = existingAddresses.find(
    (savedAddress) => savedAddress.addressId === addressId,
  );

  if (!address) {
    throw new Error("The address could not be found.");
  }

  let nextAddresses = existingAddresses.filter(
    (savedAddress) => savedAddress.addressId !== addressId,
  );

  if (address.isDefault && nextAddresses.length > 0) {
    nextAddresses = ensureSingleDefault(
      nextAddresses,
      nextAddresses[0].addressId,
    );
  }

  persistAddresses(nextAddresses);
  return getSavedAddresses();
}

export function setDefaultAddress(addressId) {
  const existingAddresses = getSavedAddresses();

  if (!existingAddresses.some((address) => address.addressId === addressId)) {
    throw new Error("The address could not be found.");
  }

  persistAddresses(ensureSingleDefault(existingAddresses, addressId));
  return getAddressById(addressId);
}
