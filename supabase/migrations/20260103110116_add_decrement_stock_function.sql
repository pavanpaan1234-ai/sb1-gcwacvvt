/*
  # Add decrement stock function

  1. New Functions
    - `decrement_stock` - Decreases product stock when orders are placed
      - Takes product_id and quantity as parameters
      - Prevents stock from going negative

  2. Purpose
    - Automatically update product inventory when orders are placed
    - Ensure data consistency
*/

CREATE OR REPLACE FUNCTION decrement_stock(product_id uuid, quantity integer)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE products
  SET stock = GREATEST(0, stock - quantity)
  WHERE id = product_id;
END;
$$;