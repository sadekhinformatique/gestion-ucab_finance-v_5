/**
 * Supabase API Client
 * Provides authentication and entity management for the SAS Contrôle Financier application
 */

import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Entity base class for Supabase operations
class Entity {
    constructor(tableName) {
        this.tableName = tableName;
    }

    async list(orderBy = 'created_at') {
        const { data, error } = await supabase
            .from(this.tableName)
            .select('*')
            .order(orderBy, { ascending: false });

        if (error) {
            console.error(`Error listing ${this.tableName}:`, error);
            throw error;
        }
        return data || [];
    }

    async get(id) {
        const { data, error } = await supabase
            .from(this.tableName)
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error(`Error getting ${this.tableName}:`, error);
            throw error;
        }
        return data;
    }

    async filter(criteria) {
        let query = supabase.from(this.tableName).select('*');

        Object.keys(criteria).forEach(key => {
            query = query.eq(key, criteria[key]);
        });

        const { data, error } = await query;

        if (error) {
            console.error(`Error filtering ${this.tableName}:`, error);
            throw error;
        }
        return data || [];
    }

    async create(data) {
        const { data: newItem, error } = await supabase
            .from(this.tableName)
            .insert([data])
            .select()
            .single();

        if (error) {
            console.error(`Error creating ${this.tableName}:`, error);
            throw error;
        }
        return newItem;
    }

    async update(id, data) {
        const { data: updatedItem, error } = await supabase
            .from(this.tableName)
            .update(data)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error(`Error updating ${this.tableName}:`, error);
            throw error;
        }
        return updatedItem;
    }

    async delete(id) {
        const { error } = await supabase
            .from(this.tableName)
            .delete()
            .eq('id', id);

        if (error) {
            console.error(`Error deleting ${this.tableName}:`, error);
            throw error;
        }
        return true;
    }
}

// Authentication module
const auth = {
    async me() {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            return null;
        }

        // Get member profile linked to this user
        const { data: member } = await supabase
            .from('members')
            .select('*')
            .eq('user_id', user.id)
            .single();

        return {
            id: user.id,
            email: user.email,
            full_name: member?.first_name && member?.last_name
                ? `${member.first_name} ${member.last_name}`
                : user.email,
            role: member?.function === 'Président' || member?.function === 'Trésorier' ? 'admin' : 'member',
            member: member
        };
    },

    async login(email, password) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            console.error('Login error:', error);
            throw error;
        }

        return await this.me();
    },

    async signup(email, password, userData = {}) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: userData
            }
        });

        if (error) {
            console.error('Signup error:', error);
            throw error;
        }

        return data;
    },

    async logout() {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error('Logout error:', error);
        }
        window.location.href = '/';
    },

    redirectToLogin(returnUrl = '/') {
        window.location.href = `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
    },

    async isAuthenticated() {
        const { data: { session } } = await supabase.auth.getSession();
        return session !== null;
    },

    async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`
        });

        if (error) {
            console.error('Reset password error:', error);
            throw error;
        }
        return true;
    },

    async updatePassword(newPassword) {
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });

        if (error) {
            console.error('Update password error:', error);
            throw error;
        }
        return true;
    }
};

// Entities
const entities = {
    Member: new Entity('members'),
    Transaction: new Entity('transactions'),
    ReimbursementRequest: new Entity('reimbursement_requests'),
    CommunityMessage: new Entity('community_messages'),
    AppSettings: new Entity('app_settings'),
};

// Storage helper for file uploads
const storage = {
    async uploadFile(bucket, path, file) {
        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(path, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) {
            console.error('Upload error:', error);
            throw error;
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(path);

        return publicUrl;
    },

    async deleteFile(bucket, path) {
        const { error } = await supabase.storage
            .from(bucket)
            .remove([path]);

        if (error) {
            console.error('Delete file error:', error);
            throw error;
        }
        return true;
    },

    getPublicUrl(bucket, path) {
        const { data } = supabase.storage
            .from(bucket)
            .getPublicUrl(path);

        return data.publicUrl;
    }
};

// Export the base44 client
export const base44 = {
    auth,
    entities,
    storage,
    supabase // Export raw supabase client for advanced usage
};

export default base44;
