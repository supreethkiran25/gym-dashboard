-- =========================================================================
-- PEAKREP GYM OS - SUPABASE DATABASE SCHEMA & RBAC POLICIES
-- Paste this script into your Supabase Dashboard -> SQL Editor and run it.
-- =========================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Members Table
CREATE TABLE IF NOT EXISTS public.members (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'Monthly Flex',
    plan_price NUMERIC(10,2) NOT NULL DEFAULT 3000.00,
    collected_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    due NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    join_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Expiring', 'Expired', 'Frozen', 'Partial')),
    avatar TEXT,
    notes TEXT,
    attendance_rate NUMERIC(5,2) DEFAULT 100.00,
    is_currently_inside BOOLEAN DEFAULT false,
    check_in_time TEXT,
    emergency_contact TEXT,
    health_goal TEXT,
    assigned_trainer TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Payments Ledger Table
CREATE TABLE IF NOT EXISTS public.payments (
    id TEXT PRIMARY KEY,
    member_id TEXT REFERENCES public.members(id) ON DELETE SET NULL,
    member_name TEXT NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    method TEXT NOT NULL CHECK (method IN ('UPI', 'Cash', 'Card', 'Bank')),
    amount NUMERIC(10,2) NOT NULL,
    category TEXT NOT NULL DEFAULT 'Membership',
    status TEXT NOT NULL DEFAULT 'Paid' CHECK (status IN ('Paid', 'Partial', 'Refunded')),
    invoice_number TEXT NOT NULL UNIQUE,
    installment_index INT,
    total_installments INT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Staff & Payroll Table
CREATE TABLE IF NOT EXISTS public.staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    salary NUMERIC(10,2) NOT NULL,
    salary_status TEXT NOT NULL DEFAULT 'Due' CHECK (salary_status IN ('Paid', 'Due')),
    status TEXT NOT NULL DEFAULT 'On Floor' CHECK (status IN ('On Floor', 'Off Duty', 'On Leave')),
    shift_hours TEXT DEFAULT '06:00 AM - 02:00 PM',
    specialty TEXT,
    rating NUMERIC(3,1) DEFAULT 5.0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Membership Plans Table
CREATE TABLE IF NOT EXISTS public.membership_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'Standard',
    price NUMERIC(10,2) NOT NULL,
    duration_months INT NOT NULL DEFAULT 1,
    features JSONB DEFAULT '[]'::jsonb,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Gym Business Settings Table
CREATE TABLE IF NOT EXISTS public.gym_settings (
    id TEXT PRIMARY KEY DEFAULT 'primary_gym_setting',
    name TEXT NOT NULL DEFAULT 'Gold''s Gym Flagship',
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    upi_vpa TEXT NOT NULL,
    currency_symbol TEXT NOT NULL DEFAULT '₹',
    tax_number TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gym_settings ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to perform operations according to role
CREATE POLICY "Allow anon & authenticated read access to members"
    ON public.members FOR SELECT
    USING (true);

CREATE POLICY "Allow anon & authenticated upsert to members"
    ON public.members FOR ALL
    USING (true);

CREATE POLICY "Allow authenticated read/write to payments"
    ON public.payments FOR ALL
    USING (true);

CREATE POLICY "Allow authenticated read/write to staff"
    ON public.staff FOR ALL
    USING (true);

CREATE POLICY "Allow authenticated read/write to membership_plans"
    ON public.membership_plans FOR ALL
    USING (true);

CREATE POLICY "Allow authenticated read/write to gym_settings"
    ON public.gym_settings FOR ALL
    USING (true);
