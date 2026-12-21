import { expect, test } from "bun:test";
import {
  EMPTY_RENTAL_FILTERS,
  filterRentals,
  rentalDate,
} from "../src/utils/rentals";

const listing = (values) => ({
  id: 1,
  property_id: null,
  property_name: null,
  property_slug: null,
  title: "Downtown studio",
  address: "King Street, Boone",
  description: "A rental opening.",
  bedrooms: 0,
  bathrooms: "1.0",
  monthly_rent: "1250.00",
  rent_basis: "per_unit",
  available_from: "2026-12-01",
  expires_on: "2027-01-01",
  contact_url: "https://example.com",
  status: "available",
  updated_at: "2026-12-20T12:00:00Z",
  ...values,
});
const listings = [
  listing({}),
  listing({
    id: 2,
    title: "Room opening",
    address: "321 Mountain Road",
    property_id: 4,
    property_name: "Ridge Apartments",
    bedrooms: 4,
    monthly_rent: "750.50",
    rent_basis: "per_bedroom",
  }),
  listing({
    id: 3,
    title: "Two bedroom rental",
    bedrooms: 2,
    monthly_rent: 1500,
  }),
];
const filter = (values) =>
  filterRentals(listings, { ...EMPTY_RENTAL_FILTERS, ...values }).map(
    (item) => item.id,
  );

test("search matches property name, title, or address without case sensitivity", () => {
  expect(filter({ query: "  RIDGE  " })).toEqual([2]);
  expect(filter({ query: "mountain road" })).toEqual([2]);
  expect(filter({ query: "studio" })).toEqual([1]);
  expect(filter({ query: "not listed" })).toEqual([]);
});
test("budget includes its exact limit and combines with the selected rent basis", () => {
  expect(filter({ maxRent: "750.50" })).toEqual([2]);
  expect(filter({ maxRent: "750.49" })).toEqual([]);
  expect(filter({ maxRent: "1250", rentBasis: "per_unit" })).toEqual([1]);
  expect(filter({ rentBasis: "per_bedroom" })).toEqual([2]);
  expect(filter({ maxRent: "0" })).toEqual([]);
});
test("studio and four-plus-bedroom filters preserve their meaning", () => {
  expect(filter({ bedrooms: "0" })).toEqual([1]);
  expect(filter({ bedrooms: "2" })).toEqual([3]);
  expect(filter({ bedrooms: "4+" })).toEqual([2]);
  expect(filter({ bedrooms: "4+", rentBasis: "per_unit" })).toEqual([]);
  expect(filter({})).toEqual([1, 2, 3]);
});
test("invalid budget input leaves results available while the form shows an error", () => {
  expect(filter({ maxRent: "-1" })).toEqual([1, 2, 3]);
  expect(filter({ maxRent: "invalid" })).toEqual([1, 2, 3]);
});
test("date-only rental dates do not shift across browser time zones", () => {
  expect(rentalDate("2026-12-01")).toBe("Dec 1, 2026");
  expect(rentalDate("2026-12-20T00:00:00Z")).toBe("Dec 20, 2026");
  expect(rentalDate("invalid")).toBe("Date unavailable");
});
