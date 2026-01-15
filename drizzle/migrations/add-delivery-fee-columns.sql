-- Migration: Add delivery fee columns to new_book_orders table
-- Date: 2026-01-14
-- Description: Adds delivery fee tracking columns for new textbook orders

-- Add delivery fee column (stores the flat delivery fee charged)
ALTER TABLE new_book_orders 
ADD COLUMN delivery_fee NUMERIC(10, 2);

-- Add estimated total weight column (stores the calculated parcel weight in kg)
ALTER TABLE new_book_orders 
ADD COLUMN estimated_total_weight_kg NUMERIC(10, 2);

-- Add delivery pricing model column (identifies the pricing model used)
ALTER TABLE new_book_orders 
ADD COLUMN delivery_pricing_model TEXT;

-- Add comment to document the change
COMMENT ON COLUMN new_book_orders.delivery_fee IS 'Flat delivery fee charged based on parcel weight tiers';
COMMENT ON COLUMN new_book_orders.estimated_total_weight_kg IS 'Estimated total parcel weight in kilograms (books × 1kg average)';
COMMENT ON COLUMN new_book_orders.delivery_pricing_model IS 'Delivery pricing model identifier (e.g., TCG_NATIONAL_ECONOMY_FLAT)';
