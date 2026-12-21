import { Router } from "express";
import type { AccountDependencies } from "./account.js";

export function rentalInput(body: Record<string, unknown>) {
  const text = (key: string, max: number) => {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (!value || value.length > max)
      throw new Error(
        `Enter ${key.replace(/_/g, " ")} up to ${max} characters.`,
      );
    return value;
  };
  const numeric = (key: string, max: number, integer = false) => {
    const value = body[key];
    if (
      (typeof value !== "string" && typeof value !== "number") ||
      value === "" ||
      (typeof value === "string" && !value.trim())
    )
      throw new Error(`Enter ${key.replace(/_/g, " ")}.`);
    const number = Number(value);
    if (
      !Number.isFinite(number) ||
      number < 0 ||
      number > max ||
      (integer && !Number.isInteger(number))
    )
      throw new Error(`Invalid ${key.replace(/_/g, " ")}.`);
    return number;
  };
  const date = (key: string) => {
    const value = text(key, 10);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number(value.slice(0, 4)) < 1000 ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value
    )
      throw new Error("Enter a valid date.");
    return value;
  };
  const title = text("title", 160);
  const address = text("address", 500);
  const description = text("description", 5000);
  const bedrooms = numeric("bedrooms", 20, true);
  const bathrooms = numeric("bathrooms", 99.9);
  if (
    bathrooms <= 0 ||
    Math.abs(bathrooms * 10 - Math.round(bathrooms * 10)) > 1e-6
  )
    throw new Error(
      "Bathrooms must be positive with at most one decimal place.",
    );
  const rent = numeric("monthly_rent", 99999999.99);
  if (Math.abs(rent * 100 - Math.round(rent * 100)) > 1e-6)
    throw new Error("Rent must have at most two decimal places.");
  const basis = body.rent_basis;
  if (basis !== "per_unit" && basis !== "per_bedroom")
    throw new Error("Choose a rent basis.");
  const available = date("available_from");
  const expires = date("expires_on");
  if (expires < available)
    throw new Error("Expiry must be on or after the move-in date.");
  const contact = text("contact_url", 2048);
  let url: URL;
  try {
    url = new URL(contact);
  } catch {
    throw new Error("Enter a valid contact website.");
  }
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  )
    throw new Error("Use an HTTP or HTTPS contact website.");
  const status = body.status;
  if (status !== "draft" && status !== "available" && status !== "rented")
    throw new Error("Choose a listing status.");
  const propertyId =
    body.property_id === "" ||
    body.property_id === null ||
    body.property_id === undefined
      ? null
      : numeric("property_id", 2147483647, true);
  if (propertyId === 0) throw new Error("Choose a valid property.");
  return {
    title,
    address,
    description,
    bedrooms,
    bathrooms,
    monthly_rent: rent,
    rent_basis: basis,
    available_from: available,
    expires_on: expires,
    contact_url: url.href,
    status,
    property_id: propertyId,
  };
}

const select = `SELECT l.id, l.property_id, l.title, l.address, l.description,
  l.bedrooms, l.bathrooms, l.monthly_rent, l.rent_basis, l.contact_url, l.status, l.updated_at,
  DATE_FORMAT(l.available_from, '%Y-%m-%d') AS available_from,
  DATE_FORMAT(l.expires_on, '%Y-%m-%d') AS expires_on, p.name AS property_name, p.slug AS property_slug
  FROM rental_listings l LEFT JOIN properties p ON p.id = l.property_id`;

export function createRentalsRouter(deps: Pick<AccountDependencies, "query">) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(
      await deps.query(
        `${select} WHERE l.status = 'available' AND l.available_from <= CURRENT_DATE AND l.expires_on >= CURRENT_DATE AND (l.property_id IS NULL OR p.status = 'published') ORDER BY l.updated_at DESC, l.id DESC LIMIT 200`,
      ),
    );
  });
  return router;
}

// Mounted inside the staff router after its authentication and role checks.
export function createStaffRentalsRouter(deps: AccountDependencies) {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.json(
      await deps.query(
        `${select} ORDER BY l.updated_at DESC, l.id DESC LIMIT 500`,
      ),
    );
  });
  const save = async (
    req: import("express").Request,
    res: import("express").Response,
  ) => {
    let input: ReturnType<typeof rentalInput>;
    try {
      input = rentalInput(req.body ?? {});
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
      return;
    }
    if (input.property_id !== null) {
      const property = await deps.query(
        "SELECT id FROM properties WHERE id = ?",
        [input.property_id],
      );
      if (!property.length) {
        res.status(400).json({ message: "Property not found." });
        return;
      }
    }
    const columns = Object.keys(input);
    const values = Object.values(input);
    if (req.params.id) {
      if (!/^\d+$/.test(String(req.params.id))) {
        res.sendStatus(400);
        return;
      }
      const rows = await deps.query(
        "SELECT id FROM rental_listings WHERE id = ?",
        [req.params.id],
      );
      if (!rows.length) {
        res.status(404).json({ message: "Rental not found." });
        return;
      }
      await deps.execute(
        `UPDATE rental_listings SET ${columns.map((column) => `${column} = ?`).join(", ")}, updated_at = CURRENT_TIMESTAMP(3) WHERE id = ?`,
        [...values, req.params.id],
      );
      res.json({ saved: true });
    } else {
      const result = await deps.execute(
        `INSERT INTO rental_listings (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
        values,
      );
      res.status(201).json({ id: result.insertId });
    }
  };
  router.post("/", save);
  router.patch("/:id", save);
  return router;
}
