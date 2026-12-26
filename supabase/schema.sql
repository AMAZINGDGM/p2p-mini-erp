-- =============================================================================
-- AuraP2P Mini ERP — Epicor-Aligned Procurement-to-Pay (P2P) Database Schema
-- Target: Supabase (PostgreSQL 15+)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUM Types
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('staff', 'manager', 'finance');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'req_status') THEN
    CREATE TYPE req_status AS ENUM (
      'draft',
      'pending_approval',
      'approved',
      'rejected',
      'converted_to_po'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'po_status') THEN
    CREATE TYPE po_status AS ENUM (
      'issued',
      'received',
      'invoiced',
      'paid'
    );
  END IF;
END$$;

-- -----------------------------------------------------------------------------
-- 2. Master Data Tables
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code              TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  allocated_budget  NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (allocated_budget >= 0),
  used_budget       NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (used_budget >= 0),
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profiles (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email             TEXT NOT NULL UNIQUE,
  full_name         TEXT NOT NULL,
  role              user_role NOT NULL DEFAULT 'staff',
  department_id     UUID REFERENCES departments(id) ON DELETE SET NULL,
  avatar_url        TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS suppliers (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                TEXT NOT NULL UNIQUE,
  name                TEXT NOT NULL,
  contact_name        TEXT,
  email               TEXT,
  phone               TEXT,
  address             TEXT,
  tax_id              TEXT,
  payment_terms_days  INTEGER NOT NULL DEFAULT 30 CHECK (payment_terms_days >= 0),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. Transactional P2P Tables (REQ -> PO -> RCV -> AP INV)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS requisitions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  req_number        TEXT NOT NULL UNIQUE,
  department_id     UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  requester_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  supplier_id       UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  status            req_status NOT NULL DEFAULT 'draft',
  total_amount      NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  currency          TEXT NOT NULL DEFAULT 'IDR',
  needed_by_date    DATE,
  notes             TEXT,
  approved_by       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  approved_at       TIMESTAMPTZ,
  rejection_reason  TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS requisition_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requisition_id    UUID NOT NULL REFERENCES requisitions(id) ON DELETE CASCADE,
  line_number       INTEGER NOT NULL,
  item_code         TEXT,
  description       TEXT NOT NULL,
  unit_of_measure   TEXT NOT NULL DEFAULT 'EA',
  quantity          NUMERIC(14, 2) NOT NULL CHECK (quantity > 0),
  unit_price        NUMERIC(18, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal          NUMERIC(18, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (requisition_id, line_number)
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number               TEXT NOT NULL UNIQUE,
  requisition_id          UUID UNIQUE REFERENCES requisitions(id) ON DELETE SET NULL,
  department_id           UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  supplier_id             UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  issued_by               UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  status                  po_status NOT NULL DEFAULT 'issued',
  total_amount            NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  currency                TEXT NOT NULL DEFAULT 'IDR',
  expected_delivery_date  DATE,
  notes                   TEXT,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS receipts (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rcv_number         TEXT NOT NULL UNIQUE,
  purchase_order_id  UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE RESTRICT,
  received_by        UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  received_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  delivery_note_ref  TEXT,
  condition_notes    TEXT,
  is_complete        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ap_invoices (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inv_number            TEXT NOT NULL UNIQUE,
  purchase_order_id     UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE RESTRICT,
  receipt_id            UUID REFERENCES receipts(id) ON DELETE SET NULL,
  supplier_id           UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  supplier_invoice_ref  TEXT NOT NULL,
  invoice_date          DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date              DATE NOT NULL,
  amount                NUMERIC(18, 2) NOT NULL CHECK (amount >= 0),
  currency              TEXT NOT NULL DEFAULT 'IDR',
  is_paid               BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at               TIMESTAMPTZ,
  recorded_by           UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. Compliance & Audit Trail
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action       TEXT NOT NULL,
  entity_type  TEXT NOT NULL,
  entity_id    UUID,
  doc_number   TEXT,
  metadata     JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. Indexes for ERP Query Performance
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_requisitions_status ON requisitions(status);
CREATE INDEX IF NOT EXISTS idx_requisitions_department ON requisitions(department_id);
CREATE INDEX IF NOT EXISTS idx_req_lines_requisition ON requisition_lines(requisition_id);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX IF NOT EXISTS idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX IF NOT EXISTS idx_receipts_po ON receipts(purchase_order_id);
CREATE INDEX IF NOT EXISTS idx_ap_invoices_po ON ap_invoices(purchase_order_id);
CREATE INDEX IF NOT EXISTS idx_ap_invoices_is_paid ON ap_invoices(is_paid);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- -----------------------------------------------------------------------------
-- 6. Seed Data — 3 Departments & 3 Suppliers (Realistic IDR Budgets)
-- -----------------------------------------------------------------------------
INSERT INTO departments (code, name, allocated_budget, used_budget, is_active)
VALUES
  ('OPS', 'Operations & Supply Chain', 450000000.00, 142500000.00, TRUE),
  ('IT',  'Information Technology',    320000000.00, 98750000.00,  TRUE),
  ('MKT', 'Brand & Commercial',        280000000.00, 64200000.00,  TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO suppliers (code, name, contact_name, email, phone, address, tax_id, payment_terms_days, is_active)
VALUES
  (
    'SUP-001',
    'PT Nusantara Botani Aromatics',
    'Raka Pratama',
    'procurement@nusantarabotani.co.id',
    '+62-21-5550-1820',
    'Jl. Jend. Sudirman Kav. 52, Jakarta Selatan',
    '01.234.567.8-012.000',
    30,
    TRUE
  ),
  (
    'SUP-002',
    'CV Presisi Kemasan Mandiri',
    'Nadia Wijaya',
    'sales@presisikemasan.id',
    '+62-22-4210-9940',
    'Kawasan Industri Gedebage No. 18, Bandung',
    '02.876.543.2-421.000',
    45,
    TRUE
  ),
  (
    'SUP-003',
    'PT Graha Teknologi Sentosa',
    'Dimas Saputra',
    'enterprise@grahateknologi.co.id',
    '+62-31-8430-7711',
    'Jl. HR Muhammad No. 88, Surabaya',
    '03.112.998.4-609.000',
    14,
    TRUE
  )
ON CONFLICT (code) DO NOTHING;
