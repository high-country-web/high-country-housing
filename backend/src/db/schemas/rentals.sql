-- An opening can reference an existing catalog property or stand on its own.
CREATE TABLE rental_listings (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  property_id INT NULL,
  title VARCHAR(160) NOT NULL,
  address VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  bedrooms TINYINT UNSIGNED NOT NULL,
  bathrooms DECIMAL(3,1) NOT NULL,
  monthly_rent DECIMAL(10,2) UNSIGNED NOT NULL,
  rent_basis ENUM ('per_unit', 'per_bedroom') NOT NULL,
  available_from DATE NOT NULL,
  expires_on DATE NOT NULL,
  contact_url VARCHAR(2048) NOT NULL,
  status ENUM ('draft', 'available', 'rented') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_rental_availability (status, available_from, expires_on),
  CONSTRAINT fk_rental_property FOREIGN KEY (property_id) REFERENCES properties (id) ON DELETE RESTRICT,
  CONSTRAINT chk_rental_dates CHECK (expires_on >= available_from),
  CONSTRAINT chk_rental_bathrooms CHECK (bathrooms > 0),
  CONSTRAINT chk_rental_title CHECK (CHAR_LENGTH(TRIM(title)) > 0),
  CONSTRAINT chk_rental_address CHECK (CHAR_LENGTH(TRIM(address)) > 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
