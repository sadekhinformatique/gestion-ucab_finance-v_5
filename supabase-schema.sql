-- ============================================
-- SAS Contrôle Financier - Supabase Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- MEMBERS TABLE
-- ============================================
CREATE TABLE members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    identifier TEXT UNIQUE, -- Matricule
    date_of_birth DATE,
    gender TEXT CHECK (gender IN ('Masculin', 'Féminin')),
    filiere TEXT,
    niveau TEXT,
    dossier_number TEXT,
    ine TEXT,
    photo_url TEXT,
    function TEXT CHECK (function IN ('Président', 'Trésorier', 'Membre')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- TRANSACTIONS TABLE
-- ============================================
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type TEXT NOT NULL CHECK (type IN ('entree', 'sortie')),
    amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
    category TEXT NOT NULL,
    label TEXT,
    description TEXT,
    date DATE NOT NULL,
    member_id UUID REFERENCES members(id) ON DELETE SET NULL,
    receipt_url TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    approved_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- REIMBURSEMENT REQUESTS TABLE
-- ============================================
CREATE TABLE reimbursement_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    member_id UUID REFERENCES members(id) ON DELETE CASCADE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
    reason TEXT NOT NULL,
    description TEXT,
    receipt_url TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
    requested_date DATE NOT NULL,
    approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    approved_at TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- COMMUNITY MESSAGES TABLE
-- ============================================
CREATE TABLE community_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID REFERENCES members(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    attachment_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- APP SETTINGS TABLE
-- ============================================
CREATE TABLE app_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_name TEXT DEFAULT 'SAS Contrôle Financier',
    logo_url TEXT,
    primary_color TEXT DEFAULT '#2563eb',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_members_email ON members(email);
CREATE INDEX idx_members_user_id ON members(user_id);
CREATE INDEX idx_transactions_member_id ON transactions(member_id);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_reimbursement_member_id ON reimbursement_requests(member_id);
CREATE INDEX idx_reimbursement_status ON reimbursement_requests(status);
CREATE INDEX idx_community_author_id ON community_messages(author_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reimbursement_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Members policies
CREATE POLICY "Members are viewable by everyone authenticated" 
    ON members FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Members can update their own profile" 
    ON members FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can insert members" 
    ON members FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM members 
            WHERE user_id = auth.uid() 
            AND function IN ('Président', 'Trésorier')
        )
    );

CREATE POLICY "Admins can delete members" 
    ON members FOR DELETE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE user_id = auth.uid() 
            AND function IN ('Président', 'Trésorier')
        )
    );

-- Transactions policies
CREATE POLICY "Transactions are viewable by authenticated users" 
    ON transactions FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can create transactions" 
    ON transactions FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can update transactions" 
    ON transactions FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE user_id = auth.uid() 
            AND function IN ('Président', 'Trésorier')
        )
    );

CREATE POLICY "Admins can delete transactions" 
    ON transactions FOR DELETE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE user_id = auth.uid() 
            AND function IN ('Président', 'Trésorier')
        )
    );

-- Reimbursement requests policies
CREATE POLICY "Reimbursements are viewable by authenticated users" 
    ON reimbursement_requests FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Members can create their own reimbursement requests" 
    ON reimbursement_requests FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM members 
            WHERE id = member_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can update reimbursement requests" 
    ON reimbursement_requests FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE user_id = auth.uid() 
            AND function IN ('Président', 'Trésorier')
        )
    );

-- Community messages policies
CREATE POLICY "Messages are viewable by authenticated users" 
    ON community_messages FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can create messages" 
    ON community_messages FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM members 
            WHERE id = author_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own messages" 
    ON community_messages FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE id = author_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own messages" 
    ON community_messages FOR DELETE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE id = author_id 
            AND user_id = auth.uid()
        )
    );

-- App settings policies
CREATE POLICY "Settings are viewable by everyone authenticated" 
    ON app_settings FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Only admins can update settings" 
    ON app_settings FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM members 
            WHERE user_id = auth.uid() 
            AND function IN ('Président', 'Trésorier')
        )
    );

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reimbursement_requests_updated_at BEFORE UPDATE ON reimbursement_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_community_messages_updated_at BEFORE UPDATE ON community_messages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_app_settings_updated_at BEFORE UPDATE ON app_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert default app settings
INSERT INTO app_settings (app_name, logo_url, primary_color)
VALUES ('SAS Contrôle Financier', '', '#2563eb')
ON CONFLICT DO NOTHING;

-- ============================================
-- STORAGE BUCKETS (Run in Supabase Dashboard)
-- ============================================
-- Create storage buckets for:
-- 1. receipts (for transaction receipts)
-- 2. reimbursements (for reimbursement receipts)
-- 3. avatars (for member photos)
-- 4. logos (for app logo)

-- Note: Storage buckets must be created via Supabase Dashboard
-- Then configure policies for each bucket
