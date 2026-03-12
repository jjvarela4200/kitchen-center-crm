-- ─────────────────────────────────────────────────────────────
-- Kitchen Center CRM — Initial Schema
-- ─────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── LEADS ──────────────────────────────────────────────────
CREATE TABLE leads (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name     TEXT NOT NULL,
  email         TEXT NOT NULL,
  phone         TEXT,
  project_type  TEXT NOT NULL CHECK (project_type IN ('kitchen', 'bathroom', 'laundry', 'closet', 'other')),
  budget_range  TEXT CHECK (budget_range IN ('under_5k', '5k_10k', '10k_20k', '20k_50k', 'over_50k')),
  timeline      TEXT CHECK (timeline IN ('asap', '1_3_months', '3_6_months', '6_plus_months', 'planning')),
  address       TEXT,
  city          TEXT,
  state         TEXT,
  zip           TEXT,
  notes         TEXT,
  status        TEXT NOT NULL DEFAULT 'new'
                  CHECK (status IN ('new', 'contacted', 'qualified', 'quoted', 'won', 'lost')),
  assigned_to   UUID,
  source        TEXT DEFAULT 'website',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CABINET CATALOG ────────────────────────────────────────
CREATE TABLE cabinet_catalog (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku           TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  category      TEXT NOT NULL CHECK (category IN ('base', 'wall', 'tall', 'island', 'specialty')),
  style         TEXT CHECK (style IN ('shaker', 'flat_panel', 'raised_panel', 'beadboard', 'glass_front')),
  material      TEXT,
  width_in      NUMERIC(6,2),
  height_in     NUMERIC(6,2),
  depth_in      NUMERIC(6,2),
  unit_price    NUMERIC(10,2) NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  description   TEXT,
  image_url     TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── QUOTE SEQUENCES ────────────────────────────────────────
CREATE TABLE quote_sequences (
  year      INTEGER PRIMARY KEY,
  last_seq  INTEGER NOT NULL DEFAULT 0
);

-- ─── QUOTES ─────────────────────────────────────────────────
CREATE TABLE quotes (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_number  TEXT UNIQUE,
  lead_id       UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  created_by    UUID,
  status        TEXT NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft', 'sent', 'accepted', 'declined', 'expired')),
  subtotal      NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_pct  NUMERIC(5,2) NOT NULL DEFAULT 0,
  tax_pct       NUMERIC(5,2) NOT NULL DEFAULT 8.25,
  total         NUMERIC(10,2) NOT NULL DEFAULT 0,
  notes         TEXT,
  terms         TEXT,
  valid_until   DATE,
  sent_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── QUOTE ITEMS ────────────────────────────────────────────
CREATE TABLE quote_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id        UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  catalog_item_id UUID REFERENCES cabinet_catalog(id) ON DELETE SET NULL,
  sku             TEXT,
  name            TEXT NOT NULL,
  description     TEXT,
  width_in        NUMERIC(6,2),
  height_in       NUMERIC(6,2),
  depth_in        NUMERIC(6,2),
  finish_color    TEXT,
  door_style      TEXT,
  quantity        INTEGER NOT NULL DEFAULT 1,
  unit_price      NUMERIC(10,2) NOT NULL,
  line_total      NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  sort_order      INTEGER NOT NULL DEFAULT 0
);

-- ─── FUNCTIONS & TRIGGERS ────────────────────────────────────

-- Auto-generate sequential quote numbers
CREATE OR REPLACE FUNCTION generate_quote_number()
RETURNS TEXT AS $$
DECLARE
  current_year INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
  next_seq     INTEGER;
BEGIN
  INSERT INTO quote_sequences (year, last_seq) VALUES (current_year, 1)
  ON CONFLICT (year) DO UPDATE
    SET last_seq = quote_sequences.last_seq + 1
  RETURNING last_seq INTO next_seq;
  RETURN 'Q-' || current_year || '-' || LPAD(next_seq::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION set_quote_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.quote_number IS NULL OR NEW.quote_number = '' THEN
    NEW.quote_number := generate_quote_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_quote_number
  BEFORE INSERT ON quotes
  FOR EACH ROW EXECUTE FUNCTION set_quote_number();

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_leads_updated_at
  BEFORE UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_quotes_updated_at
  BEFORE UPDATE ON quotes FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
ALTER TABLE leads           ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cabinet_catalog ENABLE ROW LEVEL SECURITY;

-- Authenticated staff: full access
CREATE POLICY "staff_leads"   ON leads           FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "staff_quotes"  ON quotes          FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "staff_items"   ON quote_items     FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "staff_catalog" ON cabinet_catalog FOR ALL TO authenticated USING (TRUE) WITH CHECK (TRUE);

-- Public intake form: anon can insert leads only
CREATE POLICY "public_insert_lead" ON leads FOR INSERT TO anon WITH CHECK (TRUE);

-- ─── INDEXES ─────────────────────────────────────────────────
CREATE INDEX idx_leads_status     ON leads(status);
CREATE INDEX idx_leads_created    ON leads(created_at DESC);
CREATE INDEX idx_leads_email      ON leads(email);
CREATE INDEX idx_quotes_lead      ON quotes(lead_id);
CREATE INDEX idx_quotes_status    ON quotes(status);
CREATE INDEX idx_items_quote      ON quote_items(quote_id, sort_order);
CREATE INDEX idx_catalog_active   ON cabinet_catalog(is_active, category);
