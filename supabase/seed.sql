-- seed.sql
-- Safe initial baseline seed for Mithila Designers.
-- Intentionally does NOT insert fake customers, orders, or fabricated boutique contact details.

INSERT INTO public.business_settings (
  id,
  business_name,
  tagline,
  address,
  phone,
  email,
  opening_hours,
  is_address_confirmed,
  is_phone_confirmed,
  is_email_confirmed,
  is_hours_confirmed,
  default_currency,
  default_measurement_unit
)
VALUES (
  1,
  'Mithila Designers',
  'Handcrafted South Indian bespoke tailoring, bridal maggam blouses, and saree pre-pleating.',
  '[Boutique Address — To Be Confirmed]',
  '[Phone / WhatsApp — To Be Confirmed]',
  '[Email — To Be Confirmed]',
  '[Opening Hours — To Be Confirmed]',
  false,
  false,
  false,
  false,
  'INR',
  'in'
)
ON CONFLICT (id) DO NOTHING;

-- Provisioning the single owner account (run after creating the owner user in Supabase Auth):
-- INSERT INTO public.owner_access (user_id, is_active, display_name)
-- VALUES ('<OWNER_AUTH_USER_UUID>', true, 'Boutique Owner')
-- ON CONFLICT (user_id) DO UPDATE SET is_active = true;
