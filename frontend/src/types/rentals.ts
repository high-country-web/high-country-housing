export interface RentalListing {
  id: number;
  property_id: number | null;
  property_name: string | null;
  property_slug: string | null;
  title: string;
  address: string;
  description: string;
  bedrooms: number;
  bathrooms: number | string;
  monthly_rent: number | string;
  rent_basis: "per_unit" | "per_bedroom";
  available_from: string;
  expires_on: string;
  contact_url: string;
  status: "draft" | "available" | "rented";
  updated_at: string;
}
