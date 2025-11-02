-- PostgreSQL Database Setup Script for Asset Registry
-- Run this script to create the database and user

-- Create database (run as postgres superuser)
CREATE DATABASE asset_registry;

-- Create user (optional - if you want a dedicated user)
-- CREATE USER asset_registry_user WITH PASSWORD 'your_secure_password';

-- Grant privileges
-- GRANT ALL PRIVILEGES ON DATABASE asset_registry TO asset_registry_user;

-- Connect to the database
\c asset_registry;

-- The tables will be created automatically by the application
-- But you can verify the schema after running the app:

-- View tables
-- \dt

-- View assets table structure
-- \d assets

-- View transfers table structure
-- \d transfers

-- View indexes
-- \di
