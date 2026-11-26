export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "Federal Capital Territory (FCT)",
];

function normalizePhone(phone) {
  return phone.replace(/[\s-]/g, "");
}

export function isValidNigerianPhone(phone) {
  const normalizedPhone = normalizePhone(phone);

  return /^(0[789]\d{9}|\+?234[789]\d{9})$/.test(normalizedPhone);
}

export function validateCheckoutForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Enter your full name.";
  }

  if (!values.phone.trim()) {
    errors.phone = "Enter your phone number.";
  } else if (!isValidNigerianPhone(values.phone)) {
    errors.phone =
      "Enter a valid Nigerian mobile number, such as 08012345678.";
  }

  if (values.email.trim() && !/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.state) {
    errors.state = "Select your state.";
  }

  if (!values.city.trim()) {
    errors.city = "Enter your city or area.";
  }

  if (!values.streetAddress.trim()) {
    errors.streetAddress = "Enter your street address.";
  }

  return errors;
}
