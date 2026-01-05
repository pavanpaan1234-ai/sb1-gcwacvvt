/*
  # Update Role Constraint to Include SuperAdmin

  ## Changes
  - Drop existing role check constraint on profiles table
  - Add new constraint that includes 'user', 'customer', 'admin', and 'superadmin' roles
*/

-- Drop the existing constraint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_role_check' 
    AND table_name = 'profiles'
  ) THEN
    ALTER TABLE profiles DROP CONSTRAINT profiles_role_check;
  END IF;
END $$;

-- Add updated constraint with superadmin
ALTER TABLE profiles 
ADD CONSTRAINT profiles_role_check 
CHECK (role IN ('user', 'customer', 'admin', 'superadmin'));