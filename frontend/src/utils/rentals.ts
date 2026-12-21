import type { RentalListing } from "@/types/rentals";

export interface RentalFilters {
  query: string;
  maxRent: string;
  bedrooms: string;
  rentBasis: string;
}
export const EMPTY_RENTAL_FILTERS: RentalFilters = {
  query: "",
  maxRent: "",
  bedrooms: "",
  rentBasis: "",
};

export function filterRentals(
  listings: RentalListing[],
  filters: RentalFilters,
) {
  const query = filters.query.trim().toLocaleLowerCase();
  const budget = filters.maxRent.trim() === "" ? null : Number(filters.maxRent);
  return listings.filter((listing) => {
    if (
      query &&
      ![listing.title, listing.address, listing.property_name ?? ""].some(
        (value) => value.toLocaleLowerCase().includes(query),
      )
    )
      return false;
    if (
      budget !== null &&
      Number.isFinite(budget) &&
      budget >= 0 &&
      Number(listing.monthly_rent) > budget
    )
      return false;
    if (filters.rentBasis && listing.rent_basis !== filters.rentBasis)
      return false;
    if (
      filters.bedrooms === "4+"
        ? listing.bedrooms < 4
        : filters.bedrooms !== "" &&
          listing.bedrooms !== Number(filters.bedrooms)
    )
      return false;
    return true;
  });
}

export function rentalDate(value: string) {
  const date = new Date(`${value.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
}

export function rentalPrice(listing: Pick<RentalListing, "monthly_rent">) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(listing.monthly_rent));
}
