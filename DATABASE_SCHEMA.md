# Pinewoods Association Directory - Database Schema

**Version**: 1.0
**Last Updated**: 2026-04-04
**Database**: PostgreSQL (Supabase)
**Target Environment**: Production on Vercel/Supabase

## Table of Contents

1. [Overview](#overview)
2. [Core Tables](#core-tables)
   - [Cottages](#cottages)
   - [Households](#households)
   - [Contacts](#contacts)
   - [Relationships](#relationships)
3. [Authentication & Authorization](#authentication--authorization)
   - [Users](#users)
   - [Association Staff](#association-staff)
4. [Organization Structure](#organization-structure)
   - [Committees](#committees)
   - [Committee Members](#committee-members)
5. [Storage Configuration](#storage-configuration)
6. [Indexes](#indexes)
7. [Row-Level Security (RLS) Policies](#row-level-security-rls-policies)
8. [Views](#views)
9. [Migration Considerations](#migration-considerations)
10. [Data Integrity Rules](#data-integrity-rules)

---

## Overview

The Pinewoods Association Directory database serves approximately 750 people across 18 cottages. The schema is designed to support:

- **Directory browsing**: Display cottage information, households, and active members
- **Family trees**: Track relationships between individuals and show family connections
- **Member self-service**: Allow members to view and edit their own household information
- **Admin management**: Enable administrators to perform bulk operations, photo uploads, and status management
- **Legacy data migration**: Support importing from the existing Clarion-based system
- **Multi-household scenarios**: Handle cases where individuals appear in multiple cottages (e.g., through marriage)

### Design Principles

- **Flexible relationships**: Support complex family structures and extended household members
- **Activity status tracking**: Distinguish between active directory members, family tree members, and inactive records
- **Photo management**: Integrate with Supabase Storage for cottage and contact images
- **Security by default**: Row-level security ensures users can only view/edit appropriate data
- **Audit trail ready**: Timestamp columns support future audit logging

---

## Core Tables

### Cottages

Represents the physical cottage buildings in the association (numbered 02–24 with gaps).

```sql
CREATE TABLE cottages (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,

  -- Basic Information
  number INT NOT NULL UNIQUE,
  name TEXT,
  address TEXT NOT NULL,
  phone TEXT,

  -- Metadata
  year_built INT,
  photo_url TEXT,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE cottages IS 'Physical cottage buildings in the association';
COMMENT ON COLUMN cottages.number IS 'Cottage number (e.g., 02, 03, ..., 24)';
COMMENT ON COLUMN cottages.sort_order IS 'Display order in UI; allows custom ordering';
COMMENT ON COLUMN cottages.photo_url IS 'URL to cottage photo in Supabase Storage (public bucket)';
```

**Notes**:
- `number` is unique and serves as a natural identifier for cottage lookup
- `photo_url` should point to `gs://supabase-bucket/public/cottages/{id}/photo`
- Inactive cottages can be archived without deleting historical data

---

### Households

Family units within a cottage. Each household has a primary address; individual contacts may override with their own address.

```sql
CREATE TABLE households (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  cottage_id BIGINT NOT NULL REFERENCES cottages(id) ON DELETE RESTRICT,

  -- Household Info
  address TEXT NOT NULL,
  phone TEXT,
  email TEXT,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE households IS 'Family units within a cottage';
COMMENT ON COLUMN households.cottage_id IS 'Foreign key to cottages table';
COMMENT ON COLUMN households.phone IS 'Primary household contact number';
COMMENT ON COLUMN households.is_active IS 'Used to soft-delete or archive households';
```

**Notes**:
- `cottage_id` has `ON DELETE RESTRICT` to prevent accidental cottage deletion while households exist
- `address` is the default for contacts in this household; can be overridden per contact
- `notes` field for administrative use (e.g., "seasonal occupants", "rental property")

---

### Contacts

Individual people belonging to a household. Can appear in multiple cottages through relationships (e.g., spouse in different cottage).

```sql
CREATE TABLE contacts (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  household_id BIGINT NOT NULL REFERENCES households(id) ON DELETE RESTRICT,

  -- Personal Information
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  nickname TEXT,
  gender TEXT, -- 'M', 'F', 'Other', NULL

  -- Contact Details
  email TEXT,
  phone TEXT,
  cell TEXT,

  -- Address (optional override of household address)
  address TEXT,

  -- Dates
  birth_date DATE,
  death_date DATE,

  -- Visibility & Directory Flags
  is_active_directory BOOLEAN DEFAULT TRUE,
  include_in_family_tree BOOLEAN DEFAULT FALSE,

  -- Role in Household
  role_in_household TEXT DEFAULT 'member', -- 'parent', 'child', 'spouse', 'member', 'guest'

  -- Photo
  photo_url TEXT,

  -- Administrative
  notes TEXT,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE contacts IS 'Individual people; core directory records';
COMMENT ON COLUMN contacts.household_id IS 'Primary household; can link to other households via Relationships';
COMMENT ON COLUMN contacts.is_active_directory IS 'TRUE = shown in directory listings; FALSE = hidden but retained';
COMMENT ON COLUMN contacts.include_in_family_tree IS 'TRUE = shown in family tree even if is_active_directory is FALSE';
COMMENT ON COLUMN contacts.role_in_household IS 'Describes person s role (parent, child, spouse, member, guest)';
COMMENT ON COLUMN contacts.photo_url IS 'URL to contact photo in Supabase Storage';
```

**Notes**:
- A contact is always assigned to a primary `household_id` for billing/management purposes
- `is_active_directory` controls visibility in directory searches
- `include_in_family_tree` allows showing deceased or inactive family members in trees
- `photo_url` uses Supabase Storage path like `gs://supabase-bucket/private/contacts/{id}/photo`
- Multiple contacts per household is common (family members)

---

### Relationships

Models family connections for the family tree feature. Supports spouse, parent–child, and sibling relationships.

```sql
CREATE TABLE relationships (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  person_a_id BIGINT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  person_b_id BIGINT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,

  -- Relationship Type
  relationship_type TEXT NOT NULL, -- 'spouse', 'parent_child', 'sibling'

  -- Metadata
  notes TEXT,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  -- Constraints
  CONSTRAINT relationships_not_self CHECK (person_a_id != person_b_id),
  CONSTRAINT relationships_ordered CHECK (person_a_id < person_b_id)
);

COMMENT ON TABLE relationships IS 'Family tree connections between contacts';
COMMENT ON COLUMN relationships.relationship_type IS 'spouse, parent_child, or sibling';
COMMENT ON COLUMN relationships.notes IS 'Optional notes (e.g., divorced, estranged)';
```

**Notes**:
- `relationships_ordered` constraint ensures unique relationships (always stored with smaller ID first)
- Relationships are bidirectional; querying should check both directions or use a helper view
- `parent_child` is directional in semantic meaning but stored undirected in this schema; application logic infers direction
- Deleting a contact cascades to all its relationships
- Can be extended in future to support aunts, uncles, cousins, etc.

---

## Authentication & Authorization

### Users

Links Supabase Auth users to contact records and defines roles.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id BIGINT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,

  -- Authorization
  role TEXT NOT NULL DEFAULT 'member', -- 'member', 'admin'

  -- Profile
  email TEXT NOT NULL,

  -- Preferences
  email_notifications_enabled BOOLEAN DEFAULT TRUE,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT unique_contact_per_user UNIQUE (contact_id)
);

COMMENT ON TABLE users IS 'Links Supabase Auth to contacts; manages roles and permissions';
COMMENT ON COLUMN users.id IS 'Foreign key to auth.users(id)';
COMMENT ON COLUMN users.role IS 'member: edit own household; admin: edit anything, bulk upload photos';
```

**Notes**:
- `id` is a UUID matching Supabase Auth's user ID
- One contact can have at most one user account (via unique constraint)
- Supports future preference columns (e.g., newsletter opt-out)
- `email` is denormalized from `auth.users` for convenience
- Consider adding `last_login_at` for analytics

---

### Association Staff

Tracks staff roles and committee positions.

```sql
CREATE TABLE association_staff (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  contact_id BIGINT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,

  -- Role Information
  role TEXT NOT NULL, -- 'president', 'secretary', 'treasurer', 'board_member', etc.
  email TEXT,
  phone TEXT,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  start_date DATE,
  end_date DATE,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE association_staff IS 'Staff roles and contact information for officers';
COMMENT ON COLUMN association_staff.role IS 'Position type (president, secretary, treasurer, board_member, etc.)';
```

**Notes**:
- Allows tracking historical staff records (via `start_date` and `end_date`)
- `is_active` flag for soft-deletion
- Staff members are also contacts, enabling family tree integration

---

## Organization Structure

### Committees

Association committees and groups.

```sql
CREATE TABLE committees (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,

  -- Basic Information
  name TEXT NOT NULL,
  description TEXT,

  -- Contact
  contact_email TEXT,
  contact_phone TEXT,

  -- Status
  is_active BOOLEAN DEFAULT TRUE,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE committees IS 'Association committees (social, maintenance, governance, etc.)';
```

---

### Committee Members

Join table linking contacts to committees.

```sql
CREATE TABLE committee_members (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  committee_id BIGINT NOT NULL REFERENCES committees(id) ON DELETE CASCADE,
  contact_id BIGINT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,

  -- Role Information
  role TEXT DEFAULT 'member', -- 'chair', 'vice_chair', 'member'
  is_active BOOLEAN DEFAULT TRUE,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT unique_committee_contact UNIQUE (committee_id, contact_id)
);

COMMENT ON TABLE committee_members IS 'Membership linking contacts to committees';
COMMENT ON COLUMN committee_members.role IS 'Position within committee (chair, vice_chair, member)';
```

---

## Storage Configuration

### Supabase Storage Buckets

#### Public Bucket: `cottages`

Stores cottage photos, publicly readable.

```
gs://supabase-bucket/public/cottages/
├── {cottage_id}/
│   └── photo.jpg
```

**RLS Policy**: Public read, admin write.

#### Private Bucket: `contacts`

Stores contact photos, accessible only to authenticated users with appropriate permissions.

```
gs://supabase-bucket/private/contacts/
├── {contact_id}/
│   └── photo.jpg
```

**RLS Policy**: Users can read their own photos; admins can read/write all.

---

## Indexes

Strategic indexes for common queries and performance optimization.

```sql
-- Lookup by cottage
CREATE INDEX idx_households_cottage_id ON households(cottage_id);
CREATE INDEX idx_contacts_household_id ON contacts(household_id);

-- Search by name
CREATE INDEX idx_contacts_last_name ON contacts(last_name);
CREATE INDEX idx_contacts_first_name ON contacts(first_name);
CREATE INDEX idx_contacts_full_name ON contacts USING GIN (
  to_tsvector('english', first_name || ' ' || last_name)
);

-- Active directory filtering
CREATE INDEX idx_contacts_is_active_directory ON contacts(is_active_directory);
CREATE INDEX idx_households_is_active ON households(is_active);
CREATE INDEX idx_cottages_is_active ON cottages(is_active);

-- Relationships
CREATE INDEX idx_relationships_person_a ON relationships(person_a_id);
CREATE INDEX idx_relationships_person_b ON relationships(person_b_id);
CREATE INDEX idx_relationships_type ON relationships(relationship_type);

-- Users
CREATE INDEX idx_users_contact_id ON users(contact_id);
CREATE INDEX idx_users_role ON users(role);

-- Staff and committees
CREATE INDEX idx_association_staff_contact_id ON association_staff(contact_id);
CREATE INDEX idx_association_staff_is_active ON association_staff(is_active);
CREATE INDEX idx_committee_members_committee_id ON committee_members(committee_id);
CREATE INDEX idx_committee_members_contact_id ON committee_members(contact_id);
```

---

## Row-Level Security (RLS) Policies

All tables have RLS enabled. Policies enforce the following access rules:

### Enable RLS

```sql
ALTER TABLE cottages ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE association_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE committees ENABLE ROW LEVEL SECURITY;
ALTER TABLE committee_members ENABLE ROW LEVEL SECURITY;
```

### Cottages Policies

```sql
-- Authenticated users can read all active cottages
CREATE POLICY "authenticated_read_active_cottages"
  ON cottages FOR SELECT
  USING (auth.role() = 'authenticated' AND is_active = TRUE);

-- Admins can read all cottages (including inactive)
CREATE POLICY "admin_read_all_cottages"
  ON cottages FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can update all cottages
CREATE POLICY "admin_update_cottages"
  ON cottages FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can insert cottages
CREATE POLICY "admin_insert_cottages"
  ON cottages FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

### Households Policies

```sql
-- Authenticated users can read households for active cottages
CREATE POLICY "authenticated_read_active_households"
  ON households FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND is_active = TRUE
    AND EXISTS (
      SELECT 1 FROM cottages WHERE id = cottage_id AND is_active = TRUE
    )
  );

-- Admins can read all households
CREATE POLICY "admin_read_all_households"
  ON households FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Members can update their own household
CREATE POLICY "member_update_own_household"
  ON households FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM contacts
      WHERE household_id = households.id
        AND id IN (
          SELECT contact_id FROM users WHERE id = auth.uid()
        )
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM contacts
      WHERE household_id = households.id
        AND id IN (
          SELECT contact_id FROM users WHERE id = auth.uid()
        )
    )
  );

-- Admins can update all households
CREATE POLICY "admin_update_households"
  ON households FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can insert households
CREATE POLICY "admin_insert_households"
  ON households FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

### Contacts Policies

```sql
-- Authenticated users can read active directory contacts
CREATE POLICY "authenticated_read_active_contacts"
  ON contacts FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND is_active_directory = TRUE
    AND EXISTS (
      SELECT 1 FROM households
      WHERE id = household_id
        AND is_active = TRUE
        AND EXISTS (
          SELECT 1 FROM cottages WHERE id = cottage_id AND is_active = TRUE
        )
    )
  );

-- Admins can read all contacts
CREATE POLICY "admin_read_all_contacts"
  ON contacts FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Members can read their own household's contacts
CREATE POLICY "member_read_own_household_contacts"
  ON contacts FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND household_id IN (
      SELECT household_id FROM contacts
      WHERE id IN (
        SELECT contact_id FROM users WHERE id = auth.uid()
      )
    )
  );

-- Members can update their own contact record
CREATE POLICY "member_update_own_contact"
  ON contacts FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND id IN (
      SELECT contact_id FROM users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND id IN (
      SELECT contact_id FROM users WHERE id = auth.uid()
    )
  );

-- Members can update other contacts in their household
CREATE POLICY "member_update_own_household_contacts"
  ON contacts FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND household_id IN (
      SELECT household_id FROM contacts
      WHERE id IN (
        SELECT contact_id FROM users WHERE id = auth.uid()
      )
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND household_id IN (
      SELECT household_id FROM contacts
      WHERE id IN (
        SELECT contact_id FROM users WHERE id = auth.uid()
      )
    )
  );

-- Admins can update all contacts
CREATE POLICY "admin_update_contacts"
  ON contacts FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can insert contacts
CREATE POLICY "admin_insert_contacts"
  ON contacts FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

### Relationships Policies

```sql
-- Authenticated users can read relationships for active contacts
CREATE POLICY "authenticated_read_relationships"
  ON relationships FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND (
      EXISTS (
        SELECT 1 FROM contacts
        WHERE id = person_a_id AND is_active_directory = TRUE
      )
      OR EXISTS (
        SELECT 1 FROM contacts
        WHERE id = person_b_id AND is_active_directory = TRUE
      )
      OR EXISTS (
        SELECT 1 FROM contacts
        WHERE id = person_a_id AND include_in_family_tree = TRUE
      )
      OR EXISTS (
        SELECT 1 FROM contacts
        WHERE id = person_b_id AND include_in_family_tree = TRUE
      )
    )
  );

-- Admins can read all relationships
CREATE POLICY "admin_read_all_relationships"
  ON relationships FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can manage relationships
CREATE POLICY "admin_manage_relationships"
  ON relationships FOR ALL
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

### Users Policies

```sql
-- Users can read their own record
CREATE POLICY "user_read_own_record"
  ON users FOR SELECT
  USING (id = auth.uid());

-- Admins can read all user records
CREATE POLICY "admin_read_all_users"
  ON users FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can update their own record (except role)
CREATE POLICY "user_update_own_record"
  ON users FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM users WHERE id = auth.uid()) -- prevent role escalation
  );

-- Admins can update all user records
CREATE POLICY "admin_update_users"
  ON users FOR UPDATE
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can insert user records
CREATE POLICY "admin_insert_users"
  ON users FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

### Association Staff Policies

```sql
-- Authenticated users can read active staff
CREATE POLICY "authenticated_read_active_staff"
  ON association_staff FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND is_active = TRUE
  );

-- Admins can manage staff
CREATE POLICY "admin_manage_staff"
  ON association_staff FOR ALL
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

### Committees & Committee Members Policies

```sql
-- Authenticated users can read active committees
CREATE POLICY "authenticated_read_active_committees"
  ON committees FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND is_active = TRUE
  );

-- Admins can manage committees
CREATE POLICY "admin_manage_committees"
  ON committees FOR ALL
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Authenticated users can read active committee members
CREATE POLICY "authenticated_read_active_committee_members"
  ON committee_members FOR SELECT
  USING (
    auth.role() = 'authenticated'
    AND is_active = TRUE
    AND EXISTS (
      SELECT 1 FROM committees WHERE id = committee_id AND is_active = TRUE
    )
  );

-- Admins can manage committee members
CREATE POLICY "admin_manage_committee_members"
  ON committee_members FOR ALL
  USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

---

## Views

Convenience views for common queries.

### Active Directory View

Lists all contacts eligible for directory display.

```sql
CREATE VIEW active_directory AS
SELECT
  c.id,
  c.first_name,
  c.last_name,
  c.nickname,
  c.email,
  c.phone,
  c.cell,
  c.address,
  c.photo_url,
  c.role_in_household,
  c.gender,
  hh.id AS household_id,
  hh.address AS household_address,
  hh.phone AS household_phone,
  co.id AS cottage_id,
  co.number AS cottage_number,
  co.name AS cottage_name,
  co.address AS cottage_address,
  co.phone AS cottage_phone
FROM contacts c
JOIN households hh ON c.household_id = hh.id
JOIN cottages co ON hh.cottage_id = co.id
WHERE c.is_active_directory = TRUE
  AND hh.is_active = TRUE
  AND co.is_active = TRUE
ORDER BY co.number, hh.id, c.last_name, c.first_name;

COMMENT ON VIEW active_directory IS 'All active directory contacts with full cottage and household context';
```

### Family Tree View

Includes both active and family tree members.

```sql
CREATE VIEW family_tree_contacts AS
SELECT DISTINCT
  c.id,
  c.first_name,
  c.last_name,
  c.nickname,
  c.birth_date,
  c.death_date,
  c.gender,
  hh.id AS household_id,
  co.id AS cottage_id,
  co.number AS cottage_number
FROM contacts c
JOIN households hh ON c.household_id = hh.id
JOIN cottages co ON hh.cottage_id = co.id
WHERE (c.is_active_directory = TRUE OR c.include_in_family_tree = TRUE)
  AND hh.is_active = TRUE
  AND co.is_active = TRUE
ORDER BY co.number, c.last_name, c.first_name;

COMMENT ON VIEW family_tree_contacts IS 'Contacts eligible for family tree display';
```

### Cottage Summary View

Overview of each cottage with household and contact counts.

```sql
CREATE VIEW cottage_summary AS
SELECT
  co.id,
  co.number,
  co.name,
  co.address,
  co.year_built,
  COUNT(DISTINCT hh.id) AS household_count,
  COUNT(DISTINCT c.id) AS contact_count,
  COUNT(DISTINCT CASE WHEN c.is_active_directory THEN c.id END) AS active_contact_count
FROM cottages co
LEFT JOIN households hh ON co.id = hh.cottage_id AND hh.is_active = TRUE
LEFT JOIN contacts c ON hh.id = c.household_id
WHERE co.is_active = TRUE
GROUP BY co.id, co.number, co.name, co.address, co.year_built
ORDER BY co.number;

COMMENT ON VIEW cottage_summary IS 'Summary statistics for each cottage';
```

---

## Migration Considerations

### Importing from Legacy Clarion Database

When importing from the legacy Clarion system, follow this approach:

#### 1. Data Cleanup

- Normalize all text fields (trim whitespace, fix encoding)
- Validate phone numbers and email addresses
- Consolidate duplicate entries for the same person
- Identify and separate household units within cottages

#### 2. Migration Steps

**Step 1**: Import cottages
```sql
INSERT INTO cottages (number, name, address, phone, year_built, sort_order)
SELECT
  CAST(CottageNumber AS INT),
  CottageName,
  CottageAddress,
  CottagePhone,
  YearBuilt,
  CottageNumber
FROM legacy_clarion_cottages;
```

**Step 2**: Import households
```sql
INSERT INTO households (cottage_id, address, phone, email, is_active)
SELECT
  (SELECT id FROM cottages WHERE number = CAST(c.CottageNumber AS INT)),
  c.HouseholdAddress,
  c.HouseholdPhone,
  c.HouseholdEmail,
  c.IsActive
FROM legacy_clarion_households c;
```

**Step 3**: Import contacts
```sql
INSERT INTO contacts (household_id, first_name, last_name, nickname, email, phone, cell, address, birth_date, death_date, is_active_directory, role_in_household)
SELECT
  (SELECT id FROM households WHERE cottage_id = (SELECT id FROM cottages WHERE number = CAST(c.CottageNumber AS INT))),
  c.FirstName,
  c.LastName,
  c.Nickname,
  c.Email,
  c.HomePhone,
  c.CellPhone,
  NULLIF(c.ContactAddress, ''),
  c.BirthDate,
  c.DeathDate,
  c.IsInDirectory,
  'member'
FROM legacy_clarion_contacts c;
```

**Step 4**: Import relationships (if available in legacy system)
```sql
INSERT INTO relationships (person_a_id, person_b_id, relationship_type)
SELECT
  CASE WHEN c1.id < c2.id THEN c1.id ELSE c2.id END,
  CASE WHEN c1.id < c2.id THEN c2.id ELSE c1.id END,
  LOWER(r.RelationshipType)
FROM legacy_clarion_relationships r
JOIN contacts c1 ON r.PersonAID = c1.LegacyID
JOIN contacts c2 ON r.PersonBID = c2.LegacyID
WHERE c1.id != c2.id;
```

#### 3. Post-Migration Validation

- Verify row counts match source system
- Check for orphaned records (households without cottages, contacts without households)
- Validate referential integrity
- Test RLS policies with sample users
- Spot-check data for accuracy and completeness

#### 4. Photo Migration

- Download all photos from legacy system
- Organize by type (cottage, contact)
- Upload to Supabase Storage using `gs://` paths
- Update `photo_url` columns to match new storage paths

### UUID vs. BIGINT for IDs

- **Current schema**: Uses `BIGINT GENERATED ALWAYS AS IDENTITY` for all tables except `users`
- **Rationale**: Simpler auto-increment, easier debugging, acceptable for ~750 people
- **Alternative**: Use `UUID` for better distributed systems and privacy (harder to guess IDs)
- If switching to UUIDs, update all foreign keys and migration scripts accordingly

---

## Data Integrity Rules

### Business Logic Constraints

These rules should be enforced at both the database level (via constraints) and application level.

1. **One User Per Contact**: A contact can have at most one associated user account
2. **No Self-Relationships**: A contact cannot have a relationship with themselves
3. **Unique Relationships**: Only one relationship record per pair of people (enforced via `relationships_ordered` constraint)
4. **Cottage Number Uniqueness**: Each cottage number is unique
5. **Active Status Hierarchy**:
   - A contact cannot be `is_active_directory = TRUE` if their household is inactive
   - A household cannot be inactive if its cottage is inactive (consider enforcing at app level)
6. **Photo URLs**: Should be valid Supabase Storage paths or HTTP(S) URLs
7. **Email Format**: Validate RFC 5322 compliance at application layer
8. **Phone Format**: Normalize to consistent format (consider E.164)

### Audit & Compliance

For future audit logging:

```sql
CREATE TABLE audit_log (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  table_name TEXT NOT NULL,
  record_id BIGINT NOT NULL,
  action TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
  old_values JSONB,
  new_values JSONB,
  changed_by UUID REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_changed_at ON audit_log(changed_at);
```

---

## Appendix: Database Initialization Script

Complete SQL to set up the schema from scratch:

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables (for clean slate; comment out in production)
-- DROP TABLE IF EXISTS audit_log CASCADE;
-- DROP TABLE IF EXISTS committee_members CASCADE;
-- DROP TABLE IF EXISTS committees CASCADE;
-- DROP TABLE IF EXISTS association_staff CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;
-- DROP TABLE IF EXISTS relationships CASCADE;
-- DROP TABLE IF EXISTS contacts CASCADE;
-- DROP TABLE IF EXISTS households CASCADE;
-- DROP TABLE IF EXISTS cottages CASCADE;

-- Create all tables (see above sections for full definitions)
-- [Include all CREATE TABLE statements from this document]

-- Enable RLS on all tables
-- [Include all ALTER TABLE ... ENABLE ROW LEVEL SECURITY statements]

-- Create all RLS policies
-- [Include all CREATE POLICY statements]

-- Create views
-- [Include all CREATE VIEW statements]

-- Create indexes
-- [Include all CREATE INDEX statements]

-- Verify setup
SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public';
```

---

## Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-04-04 | Initial schema design and documentation |

---

## Related Documentation

- [Pinewoods Directory Web App](project_pinewoods_directory.md) — High-level project overview
- [Pinewoods Phase 2 Features](project_pinewoods_phase2.md) — Planned features including family trees and photo uploads
- [Supabase Documentation](https://supabase.com/docs) — Official Supabase reference
- [PostgreSQL Documentation](https://www.postgresql.org/docs/) — SQL and constraint reference
