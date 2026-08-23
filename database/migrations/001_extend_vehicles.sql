-- =========================================================
-- Migration: 001_extend_vehicles
-- Adds the extended catalog fields to an EXISTING `vehicles` table
-- without dropping any data. Safe to re-run (all statements are
-- idempotent via IF NOT EXISTS).
--
-- Use this instead of schema.sql when you already have a database
-- with data in it. Run with:
--   psql -U <user> -d <database> -f database/migrations/001_extend_vehicles.sql
-- =========================================================

ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS year INTEGER;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS fuel_type VARCHAR(30);
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS transmission VARCHAR(30);
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS mileage NUMERIC(10, 2);
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS engine VARCHAR(100);
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS seating_capacity INTEGER;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS description TEXT;
