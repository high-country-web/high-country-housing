import { describe, expect, test } from "bun:test";
import { rentalInput } from "../src/routes/rentals.js";

const opening = {
  title: "Two bedroom opening",
  address: "123 Main St, Boone, NC",
  description: "Contact the property for a tour.",
  bedrooms: "2",
  bathrooms: "1.5",
  monthly_rent: "1400.50",
  rent_basis: "per_unit",
  available_from: "2026-12-01",
  expires_on: "2027-01-01",
  contact_url: "https://example.com/apply",
  status: "available",
};

describe("rental opening validation", () => {
  test("supports standalone openings and links to catalog properties", () => {
    expect(rentalInput(opening).property_id).toBeNull();
    expect(rentalInput({ ...opening, property_id: "12" }).property_id).toBe(12);
    expect(rentalInput(opening).monthly_rent).toBe(1400.5);
    expect(rentalInput({ ...opening, bedrooms: "0" }).bedrooms).toBe(0);
  });
  test("rejects unsafe contact links and invalid numeric data", () => {
    for (const change of [
      { contact_url: "javascript:alert(1)" },
      { contact_url: "https://user:password@example.com" },
      { monthly_rent: "NaN" },
      { monthly_rent: "" },
      { monthly_rent: -1 },
      { monthly_rent: "12.345" },
      { bedrooms: 1.5 },
      { bathrooms: 0 },
      { bathrooms: 1.25 },
      { property_id: 0 },
      { property_id: "oops" },
      { title: " " },
      { rent_basis: "yearly" },
      { status: "published" },
    ])
      expect(() => rentalInput({ ...opening, ...change })).toThrow();
  });
  test("rejects impossible or reversed availability dates", () => {
    for (const change of [
      { available_from: "2026-02-30" },
      { expires_on: "2026-11-30" },
      { expires_on: "not-a-date" },
    ])
      expect(() => rentalInput({ ...opening, ...change })).toThrow();
  });
});
