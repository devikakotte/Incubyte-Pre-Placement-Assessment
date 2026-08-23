-- =========================================================
-- CarDeal — Car Dealership Inventory System
-- PostgreSQL schema
-- =========================================================
-- Run with:  psql -U <user> -d <database> -f database/schema.sql
-- This script is idempotent-ish: it drops existing tables first,
-- so only run it against a database you intend to (re)initialize.
-- =========================================================

-- Clean slate (safe order due to FK dependencies)
DROP TABLE IF EXISTS purchases CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Roles are constrained at the database level as well as the
-- application level (defense in depth).
CREATE TABLE users (
    id             SERIAL PRIMARY KEY,
    name           VARCHAR(120)  NOT NULL,
    email          VARCHAR(255)  NOT NULL UNIQUE,
    password_hash  VARCHAR(255)  NOT NULL,
    role           VARCHAR(10)   NOT NULL DEFAULT 'CUSTOMER'
                     CHECK (role IN ('CUSTOMER', 'ADMIN')),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE vehicles (
    id                SERIAL PRIMARY KEY,
    make              VARCHAR(100)   NOT NULL,
    model             VARCHAR(100)   NOT NULL,
    category          VARCHAR(50)    NOT NULL,
    price             NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    quantity          INTEGER        NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    -- Extended catalog fields (all optional so a minimal vehicle can still
    -- be created with just the core kata-required fields above).
    year              INTEGER,
    fuel_type         VARCHAR(30),
    transmission      VARCHAR(30),
    mileage           NUMERIC(10, 2),
    engine            VARCHAR(100),
    seating_capacity  INTEGER,
    image_url         TEXT,
    description       TEXT,
    created_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE purchases (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    vehicle_id    INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    price_at_purchase NUMERIC(12, 2) NOT NULL CHECK (price_at_purchase >= 0),
    purchased_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful indexes for search & lookups
CREATE INDEX idx_vehicles_make      ON vehicles (make);
CREATE INDEX idx_vehicles_model     ON vehicles (model);
CREATE INDEX idx_vehicles_category  ON vehicles (category);
CREATE INDEX idx_vehicles_price     ON vehicles (price);
CREATE INDEX idx_purchases_user_id  ON purchases (user_id);
CREATE INDEX idx_purchases_vehicle_id ON purchases (vehicle_id);

-- Keep updated_at current automatically
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_vehicles_updated_at
    BEFORE UPDATE ON vehicles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =========================================================
-- Optional seed data (comment out if you want a clean start)
-- =========================================================
INSERT INTO vehicles
    (make, model, category, price, quantity, year, fuel_type, transmission, mileage, engine, seating_capacity, image_url, description)
VALUES
    ('Toyota',    'Camry',    'Sedan', 28000.00, 5,  2023, 'Petrol',   'Automatic', 32.0, '2.5L 4-Cylinder', 5,
     'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
     'A reliable, fuel-efficient sedan with a comfortable ride and modern safety features.'),
    ('Toyota',    'RAV4',     'SUV', 32500.00, 3,  2023, 'Hybrid',   'Automatic', 41.0, '2.5L Hybrid', 5,
     'https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800',
     'A versatile hybrid SUV with excellent mileage and generous cargo space.'),
    ('Honda',     'Civic',    'Sedan', 24500.00, 8,  2023, 'Petrol',   'Manual',    35.0, '1.5L Turbo', 5,
     'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800',
     'A sporty compact sedan known for its sharp handling and low running costs.'),
    ('Honda',     'CR-V',     'SUV', 31000.00, 0,  2022, 'Petrol',   'Automatic', 30.0, '1.5L Turbo', 5,
     'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800',
     'A family-friendly SUV with a spacious cabin and top safety ratings.'),
    ('Ford',      'Mustang',  'Coupe', 42000.00, 2,  2024, 'Petrol',   'Manual',    22.0, '5.0L V8', 4,
     'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=800',
     'An iconic American muscle car delivering thrilling performance and bold styling.'),
    ('Ford',      'F-150',    'Truck', 45500.00, 4,  2023, 'Diesel',   'Automatic', 24.0, '3.0L V6 Diesel', 6,
     'https://images.unsplash.com/photo-1595758228888-5a2789457d1f?w=800',
     'A tough, dependable pickup truck built for work and everyday hauling.'),
    ('Tesla',     'Model 3',  'Sedan', 41000.00, 6,  2024, 'Electric', 'Automatic', 0,    'Dual Motor Electric', 5,
     'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800',
     'An all-electric sedan with instant torque, long range, and cutting-edge tech.'),
    ('BMW',       'X5',       'SUV', 68000.00, 1,  2024, 'Petrol',   'Automatic', 26.0, '3.0L Turbo I6', 5,
     'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
     'A premium performance SUV combining luxury, power, and refined handling.'),
    ('Chevrolet', 'Corvette', 'Coupe', 67500.00, 0,  2023, 'Petrol',   'Automatic', 19.0, '6.2L V8', 2,
     'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
     'A high-performance American sports car with race-inspired engineering.'),
    ('Hyundai',   'Elantra',  'Sedan', 21000.00, 10, 2023, 'Petrol',   'Automatic', 38.0, '2.0L 4-Cylinder', 5,
     'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?w=800',
     'An affordable, well-equipped sedan offering great value for everyday driving.');
