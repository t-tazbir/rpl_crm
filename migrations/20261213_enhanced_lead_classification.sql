-- Enhanced lead classification and property requirements.
-- Review the deployed schema first: this migration assumes the existing `leads`
-- table and its category/stage definitions match the repository's MariaDB dump.
-- It is intentionally additive and must be applied once, after a verified backup.

ALTER TABLE `leads`
  MODIFY COLUMN `stage` ENUM('Lead','Prospect','High Prospect','Priority','High Priority','Won') NOT NULL DEFAULT 'Lead',
  ADD COLUMN `bedroom_preference` VARCHAR(50) DEFAULT NULL,
  ADD COLUMN `commercial_type` VARCHAR(50) DEFAULT NULL,
  ADD COLUMN `office_location` VARCHAR(150) DEFAULT NULL,
  ADD COLUMN `residential_location` VARCHAR(150) DEFAULT NULL,
  ADD COLUMN `village` VARCHAR(150) DEFAULT NULL,
  ADD COLUMN `price_range_min` DECIMAL(15,2) DEFAULT NULL,
  ADD COLUMN `price_range_max` DECIMAL(15,2) DEFAULT NULL,
  ADD CONSTRAINT `chk_leads_price_range_nonnegative`
    CHECK (`price_range_min` IS NULL OR `price_range_min` >= 0),
  ADD CONSTRAINT `chk_leads_price_range_max_nonnegative`
    CHECK (`price_range_max` IS NULL OR `price_range_max` >= 0),
  ADD CONSTRAINT `chk_leads_price_range_order`
    CHECK (`price_range_min` IS NULL OR `price_range_max` IS NULL OR `price_range_min` <= `price_range_max`);

CREATE TABLE `lead_amenities` (
  `lead_id` INT(11) NOT NULL,
  `amenity` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`lead_id`, `amenity`),
  KEY `idx_lead_amenities_amenity_lead` (`amenity`, `lead_id`),
  CONSTRAINT `lead_amenities_ibfk_1`
    FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
