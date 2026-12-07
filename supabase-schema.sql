-- ====================================================================
-- MediGo pre-launch PostgreSQL schema
-- This schema provides storage only; it is not proof of ADR/P650, GDPR, ApBetrO or eIDAS compliance.
-- Non-destructive table creation and additive column updates; review before applying to an existing project.
-- ====================================================================

-- 1. Create Organizations Table (Polymorphic Organization Schema)
CREATE TABLE IF NOT EXISTS public.organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('HOSPITAL', 'CLINIC', 'PHARMACY', 'CARE_HOME', 'LABORATORY', 'INDIVIDUAL_PATIENT')),
  contract_number TEXT UNIQUE,
  address_street TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT DEFAULT 'HE' NOT NULL,
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_organizations_type ON public.organizations(type);
CREATE INDEX IF NOT EXISTS idx_organizations_city ON public.organizations(city);

-- 2. Retention Policies Table
-- Retention is purpose- and record-category-specific. No generic legal period is preselected.
CREATE TABLE IF NOT EXISTS public.retention_policies (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  retention_period_days INT NOT NULL,
  legal_basis TEXT NOT NULL,
  anonymize_instead_of_delete BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Existing retention policies are preserved. Configure each policy only after a record-category legal review.
ALTER TABLE public.retention_policies ALTER COLUMN retention_period_days DROP DEFAULT;

-- 3. Update Users Table (Preserving all existing records while adding v3 fields)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  phone TEXT,
  organization TEXT,
  contract_number TEXT,
  facility_type TEXT,
  facility_address TEXT,
  vehicle_reg_number TEXT,
  active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Safely add missing columns to users without dropping data
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS organization_id TEXT REFERENCES public.organizations(id) ON DELETE SET NULL;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS pin_code_hash TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS device_public_key TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE NOT NULL;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS token_version INT DEFAULT 0 NOT NULL;

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_org_id ON public.users(organization_id);

-- 4. Update Orders Table (Dual Relations & State Machine Extension)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  tracking_number TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL,
  transport_type TEXT NOT NULL,
  pickup_clinic_name TEXT NOT NULL,
  pickup_address TEXT NOT NULL,
  delivery_lab_name TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  specimen_box_count INT DEFAULT 1 NOT NULL,
  sample_category TEXT,
  driver_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  driver_name TEXT,
  data_payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Safely add missing columns to orders without dropping data
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS origin_organization_id TEXT REFERENCES public.organizations(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS destination_org_id TEXT REFERENCES public.organizations(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS public_access_token TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS specimen_category TEXT DEFAULT 'UN3373_CATEGORY_B_SPECIMEN';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS quarantine_reason TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS retention_policy_id TEXT REFERENCES public.retention_policies(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS retention_expires_at TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS anonymized_at TIMESTAMPTZ;

-- Update status constraint to include QUARANTINED_UNSYNCED
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders 
  ADD CONSTRAINT orders_status_check 
  CHECK (status IN ('SCHEDULED', 'PRE_TRIP_CHECK', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'QUARANTINED_UNSYNCED', 'CANCELLED'));

CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_origin_org ON public.orders(origin_organization_id);
CREATE INDEX IF NOT EXISTS idx_orders_dest_org ON public.orders(destination_org_id);
CREATE INDEX IF NOT EXISTS idx_orders_public_token ON public.orders(public_access_token);

-- 5. Audit Logs Table (Conflict Resolution & eIDAS Compliance)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY,
  order_id TEXT,
  action TEXT NOT NULL,
  performed_by_id TEXT,
  performed_by_name TEXT,
  performed_by_role TEXT,
  details JSONB NOT NULL,
  conflict_resolution TEXT DEFAULT 'NONE',
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.audit_logs ADD COLUMN IF NOT EXISTS conflict_resolution TEXT DEFAULT 'NONE';

CREATE INDEX IF NOT EXISTS idx_audit_logs_order ON public.audit_logs(order_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_time ON public.audit_logs(timestamp DESC);

-- 6. Login Attempts & Rate Limits Table (Anti-Brute Force Protection)
CREATE TABLE IF NOT EXISTS public.login_attempts (
  id TEXT PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('EMAIL', 'IP')),
  identifier TEXT NOT NULL,
  attempts INT DEFAULT 0 NOT NULL,
  first_attempt_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  locked_until TIMESTAMPTZ,
  lockout_duration_minutes INT DEFAULT 0 NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_key ON public.login_attempts(key);
CREATE INDEX IF NOT EXISTS idx_login_attempts_identifier ON public.login_attempts(identifier);
CREATE INDEX IF NOT EXISTS idx_login_attempts_locked_until ON public.login_attempts(locked_until);

-- 7. Refresh Tokens Table (Rotation, SHA-256 Hashing, Family Reuse Detection)
CREATE TABLE IF NOT EXISTS public.refresh_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  family_id TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  replaced_by_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  ip TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON public.refresh_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_family ON public.refresh_tokens(family_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON public.refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires ON public.refresh_tokens(expires_at);

-- 8. Enable Row Level Security (RLS) for GDPR/UN 3373 Compliance
-- The backend uses the Supabase service_role key which automatically bypasses RLS,
-- while unauthorized public direct requests via anon keys are strictly blocked.
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.retention_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refresh_tokens ENABLE ROW LEVEL SECURITY;

-- Allow full access to the service_role key (used by MediGo server backend)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_refresh_tokens') THEN
    CREATE POLICY service_role_full_access_refresh_tokens ON public.refresh_tokens FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_login_attempts') THEN
    CREATE POLICY service_role_full_access_login_attempts ON public.login_attempts FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_organizations') THEN
    CREATE POLICY service_role_full_access_organizations ON public.organizations FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_retention') THEN
    CREATE POLICY service_role_full_access_retention ON public.retention_policies FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_users') THEN
    CREATE POLICY service_role_full_access_users ON public.users FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_orders') THEN
    CREATE POLICY service_role_full_access_orders ON public.orders FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'service_role_full_access_audit') THEN
    CREATE POLICY service_role_full_access_audit ON public.audit_logs FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- No healthcare organizations, contacts, contracts or test users are inserted by this schema.
-- Register only facilities that have actually agreed to a pilot and whose details are verified.

-- ====================================================================
-- Durable shipment persistence
-- Each operational order mutation and its audit row are committed in the
-- same PostgreSQL transaction. The function is callable only by service_role.
-- ====================================================================

DROP FUNCTION IF EXISTS public.medigo_persist_order_with_audit(TEXT, JSONB, JSONB);

CREATE OR REPLACE FUNCTION public.medigo_persist_order_with_audit(
  p_operation TEXT,
  p_order JSONB,
  p_audit JSONB DEFAULT NULL,
  p_expected_updated_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order_id TEXT;
  v_saved_payload JSONB;
BEGIN
  IF p_audit IS NULL THEN
    RAISE EXCEPTION 'audit event is required for shipment persistence';
  END IF;

  v_order_id := NULLIF(p_order ->> 'id', '');
  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'shipment id is required';
  END IF;

  IF p_operation = 'create' THEN
    INSERT INTO public.orders (
      id,
      tracking_number,
      status,
      transport_type,
      pickup_clinic_name,
      pickup_address,
      delivery_lab_name,
      delivery_address,
      specimen_box_count,
      sample_category,
      driver_id,
      driver_name,
      data_payload,
      created_at,
      updated_at
    )
    VALUES (
      v_order_id,
      p_order ->> 'trackingNumber',
      p_order ->> 'status',
      p_order ->> 'transportType',
      p_order ->> 'pickupClinicName',
      p_order ->> 'pickupAddress',
      p_order ->> 'deliveryLabName',
      p_order ->> 'deliveryAddress',
      COALESCE(NULLIF(p_order ->> 'specimenBoxCount', '')::INT, 1),
      p_order ->> 'sampleCategory',
      NULLIF(p_order ->> 'driverId', ''),
      NULLIF(p_order ->> 'driverName', ''),
      p_order,
      COALESCE(NULLIF(p_order ->> 'createdAt', '')::TIMESTAMPTZ, NOW()),
      COALESCE(NULLIF(p_order ->> 'updatedAt', '')::TIMESTAMPTZ, NOW())
    )
    RETURNING data_payload INTO v_saved_payload;

  ELSIF p_operation = 'update' THEN
    IF p_expected_updated_at IS NULL THEN
      RAISE EXCEPTION 'expected shipment version is required for updates';
    END IF;

    UPDATE public.orders
    SET
      tracking_number = p_order ->> 'trackingNumber',
      status = p_order ->> 'status',
      transport_type = p_order ->> 'transportType',
      pickup_clinic_name = p_order ->> 'pickupClinicName',
      pickup_address = p_order ->> 'pickupAddress',
      delivery_lab_name = p_order ->> 'deliveryLabName',
      delivery_address = p_order ->> 'deliveryAddress',
      specimen_box_count = COALESCE(NULLIF(p_order ->> 'specimenBoxCount', '')::INT, 1),
      sample_category = p_order ->> 'sampleCategory',
      driver_id = NULLIF(p_order ->> 'driverId', ''),
      driver_name = NULLIF(p_order ->> 'driverName', ''),
      data_payload = p_order,
      updated_at = COALESCE(NULLIF(p_order ->> 'updatedAt', '')::TIMESTAMPTZ, NOW())
    WHERE id = v_order_id AND updated_at = p_expected_updated_at
    RETURNING data_payload INTO v_saved_payload;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'shipment not found';
    END IF;
  ELSE
    RAISE EXCEPTION 'unsupported shipment persistence operation';
  END IF;

  IF p_audit IS NOT NULL THEN
    INSERT INTO public.audit_logs (
      id,
      order_id,
      action,
      performed_by_id,
      performed_by_name,
      performed_by_role,
      details,
      conflict_resolution,
      timestamp
    )
    VALUES (
      COALESCE(NULLIF(p_audit ->> 'id', ''), gen_random_uuid()::TEXT),
      v_order_id,
      COALESCE(p_audit ->> 'actionDescription', 'SHIPMENT_UPDATED'),
      NULLIF(p_audit ->> 'userId', ''),
      NULLIF(p_audit ->> 'userName', ''),
      NULLIF(p_audit ->> 'userRole', ''),
      p_audit,
      COALESCE(p_audit ->> 'conflictResolution', 'NONE'),
      COALESCE(NULLIF(p_audit ->> 'createdAt', '')::TIMESTAMPTZ, NOW())
    );
  END IF;

  RETURN v_saved_payload;
END;
$$;

REVOKE ALL ON FUNCTION public.medigo_persist_order_with_audit(TEXT, JSONB, JSONB, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.medigo_persist_order_with_audit(TEXT, JSONB, JSONB, TIMESTAMPTZ) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.medigo_persist_order_with_audit(TEXT, JSONB, JSONB, TIMESTAMPTZ) TO service_role;


-- Read-only readiness RPC used by the server to confirm this migration set is installed.
CREATE OR REPLACE FUNCTION public.medigo_database_health()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$ SELECT TRUE $$;

REVOKE ALL ON FUNCTION public.medigo_database_health() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.medigo_database_health() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.medigo_database_health() TO service_role;


-- Atomic login-failure counter: serializes concurrent attempts per email/IP key.
-- This prevents parallel serverless requests from overwriting one another's increments.
CREATE OR REPLACE FUNCTION public.medigo_record_login_failure(
  p_key TEXT,
  p_type TEXT,
  p_identifier TEXT,
  p_max_attempts INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_record public.login_attempts%ROWTYPE;
  v_now TIMESTAMPTZ := clock_timestamp();
  v_reset_window BOOLEAN;
  v_next_attempts INT;
  v_lockout_minutes INT := 0;
  v_locked_until TIMESTAMPTZ := NULL;
BEGIN
  IF NULLIF(BTRIM(p_key), '') IS NULL
    OR NULLIF(BTRIM(p_identifier), '') IS NULL
    OR p_type NOT IN ('EMAIL', 'IP')
    OR p_max_attempts < 1 THEN
    RAISE EXCEPTION 'invalid login failure counter input';
  END IF;

  INSERT INTO public.login_attempts (
    id, key, type, identifier, attempts, first_attempt_at,
    lockout_duration_minutes, updated_at
  )
  VALUES (
    gen_random_uuid()::TEXT, p_key, p_type, p_identifier, 0,
    v_now, 0, v_now
  )
  ON CONFLICT (key) DO NOTHING;

  -- The row lock serializes increments for this email/IP, including the first insert race.
  SELECT *
  INTO v_record
  FROM public.login_attempts
  WHERE key = p_key
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'login failure counter could not be loaded';
  END IF;

  v_reset_window :=
    v_record.first_attempt_at <= v_now - INTERVAL '15 minutes'
    AND (v_record.locked_until IS NULL OR v_record.locked_until <= v_now);

  v_next_attempts := CASE
    WHEN v_reset_window THEN 1
    ELSE v_record.attempts + 1
  END;

  IF v_next_attempts >= p_max_attempts THEN
    v_lockout_minutes := LEAST(
      60,
      POWER(2, GREATEST(0, v_next_attempts - p_max_attempts))::INT
    );
    v_locked_until := v_now + v_lockout_minutes * INTERVAL '1 minute';
  END IF;

  UPDATE public.login_attempts
  SET
    attempts = v_next_attempts,
    first_attempt_at = CASE WHEN v_reset_window THEN v_now ELSE v_record.first_attempt_at END,
    locked_until = v_locked_until,
    lockout_duration_minutes = v_lockout_minutes,
    updated_at = v_now
  WHERE id = v_record.id
  RETURNING * INTO v_record;

  RETURN jsonb_build_object(
    'id', v_record.id,
    'key', v_record.key,
    'type', v_record.type,
    'identifier', v_record.identifier,
    'attempts', v_record.attempts,
    'first_attempt_at', v_record.first_attempt_at,
    'locked_until', v_record.locked_until,
    'lockout_duration_minutes', v_record.lockout_duration_minutes,
    'updated_at', v_record.updated_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.medigo_record_login_failure(TEXT, TEXT, TEXT, INT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.medigo_record_login_failure(TEXT, TEXT, TEXT, INT) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.medigo_record_login_failure(TEXT, TEXT, TEXT, INT) TO service_role;

-- Readiness must verify both privileged RPCs used by production persistence and authentication.
CREATE OR REPLACE FUNCTION public.medigo_database_health()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    to_regprocedure('public.medigo_persist_order_with_audit(text,jsonb,jsonb,timestamp with time zone)') IS NOT NULL
    AND to_regprocedure('public.medigo_record_login_failure(text,text,text,integer)') IS NOT NULL
$$;

REVOKE ALL ON FUNCTION public.medigo_database_health() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.medigo_database_health() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.medigo_database_health() TO service_role;
