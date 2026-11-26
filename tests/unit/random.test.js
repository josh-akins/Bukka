import assert from "node:assert/strict";
import test from "node:test";
import { generateBookingId } from "../../src/utils/booking.js";
import { getRandomCharacters } from "../../src/utils/random.js";

test("getRandomCharacters returns an empty string for zero length", () => {
  assert.equal(getRandomCharacters(0), "");
});

test("getRandomCharacters returns only the existing safe identifier alphabet", () => {
  const value = getRandomCharacters(32);

  assert.equal(value.length, 32);
  assert.match(value, /^[A-HJ-NP-Z2-9]+$/);
});

test("shared random characters preserve the booking reference format", () => {
  const bookingId = generateBookingId([]);

  assert.match(bookingId, /^booking-\d+-[A-HJ-NP-Z2-9]{8}$/);
});
