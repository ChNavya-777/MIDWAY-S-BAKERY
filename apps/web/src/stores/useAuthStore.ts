import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, isSupabaseConfigured } from '../utils/supabase';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: string; // For Admin
}

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
  
  checkSession: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  loginWithOtp: (phone: string, otp: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, phone: string) => Promise<boolean>;
  adminLogin: (user: UserProfile, token: string) => void;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAdmin: false,
      loading: false,
      error: null,

      clearError: () => set({ error: null }),

      adminLogin: (user, token) => set({ user, token, isAdmin: true, error: null }),

      checkSession: async () => {
        const token = get().token;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

        if (token) {
          set({ loading: true });
          try {
            const response = await fetch(`${apiUrl}/api/auth/me`, {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            if (response.ok) {
              const resJson = await response.json();
              if (resJson.success && resJson.user) {
                set({ 
                  user: resJson.user,
                  isAdmin: !!resJson.user.isAdmin || resJson.user.role === 'admin' || resJson.user.role === 'Super Admin'
                });
              } else {
                set({ user: null, token: null, isAdmin: false });
              }
            } else {
              set({ user: null, token: null, isAdmin: false });
            }
          } catch (err) {
            console.warn('[auth]: JWT me session check failed. Keeping local session state.', err);
          } finally {
            set({ loading: false });
          }
        } else if (isSupabaseConfigured && supabase) {
          set({ loading: true });
          try {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) throw error;
            if (session?.user) {
              set({
                user: {
                  id: session.user.id,
                  name: session.user.user_metadata?.name || 'Heritage Member',
                  email: session.user.email || '',
                  phone: session.user.phone || '',
                  avatar: session.user.user_metadata?.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
                }
              });
            }
          } catch (err: any) {
            console.error('[auth]: Failed to check Supabase session', err);
          } finally {
            set({ loading: false });
          }
        }
      },

      loginWithEmail: async (email, password) => {
        set({ loading: true, error: null });
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        
        try {
          // 1. Try our Express JWT auth API
          try {
            const response = await fetch(`${apiUrl}/api/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password })
            });

            if (response.ok) {
              const resJson = await response.json();
              if (resJson.success && resJson.token) {
                set({
                  token: resJson.token,
                  user: resJson.user,
                  isAdmin: !!resJson.user?.isAdmin || resJson.user?.role === 'admin' || resJson.user?.role === 'Super Admin',
                  loading: false
                });
                return true;
              }
            } else {
              const errData = await response.json();
              throw new Error(errData.message || 'Invalid email or password');
            }
          } catch (apiErr: any) {
            // If it's a validation error, propagate it
            if (apiErr.message && apiErr.message !== 'Failed to fetch') {
              throw apiErr;
            }
            console.warn('[auth]: Express JWT login failed/offline. Trying Supabase or Mock fallback.', apiErr);
          }

          // 2. Try Supabase if configured
          if (isSupabaseConfigured && supabase) {
            const { data, error } = await supabase.auth.signInWithPassword({
              email,
              password
            });
            if (error) throw error;
            if (data?.user) {
              set({
                user: {
                  id: data.user.id,
                  name: data.user.user_metadata?.name || 'Heritage Member',
                  email: data.user.email || '',
                  phone: data.user.phone || '',
                  avatar: data.user.user_metadata?.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
                },
                loading: false
              });
              return true;
            }
          } else {
            // 3. Mock login fallback
            await new Promise(resolve => setTimeout(resolve, 800));
            set({
              user: {
                id: 'u-rohan',
                name: 'Rohan Kumar',
                email: email,
                phone: '9876543210',
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
              },
              token: 'mock_jwt_token_for_rohan',
              loading: false
            });
            return true;
          }
          return false;
        } catch (err: any) {
          set({ error: err.message || 'Login failed', loading: false });
          return false;
        }
      },

      loginWithOtp: async (phone, otp) => {
        set({ loading: true, error: null });
        try {
          if (isSupabaseConfigured && supabase) {
            const { data, error } = await supabase.auth.verifyOtp({
              phone,
              token: otp,
              type: 'sms'
            });
            if (error) throw error;
            if (data?.user) {
              set({
                user: {
                  id: data.user.id,
                  name: data.user.user_metadata?.name || 'Heritage Member',
                  email: data.user.email || '',
                  phone: data.user.phone || '',
                  avatar: data.user.user_metadata?.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
                },
                loading: false
              });
              return true;
            }
          } else {
            // Mock OTP verification success
            await new Promise(resolve => setTimeout(resolve, 800));
            set({
              user: {
                id: 'u-rohan',
                name: 'Rohan Kumar',
                email: 'rohan.kumar@example.com',
                phone: phone,
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
              },
              token: 'mock_jwt_token_for_rohan',
              loading: false
            });
            return true;
          }
          return false;
        } catch (err: any) {
          set({ error: err.message || 'OTP verification failed', loading: false });
          return false;
        }
      },

      register: async (name, email, password, phone) => {
        set({ loading: true, error: null });
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

        try {
          // 1. Try our Express JWT auth API
          try {
            const response = await fetch(`${apiUrl}/api/auth/signup`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, email, password, phone })
            });

            if (response.ok) {
              const resJson = await response.json();
              if (resJson.success && resJson.token) {
                set({
                  token: resJson.token,
                  user: resJson.user,
                  loading: false
                });
                return true;
              }
            } else {
              const errData = await response.json();
              throw new Error(errData.message || 'Registration failed');
            }
          } catch (apiErr: any) {
            if (apiErr.message && apiErr.message !== 'Failed to fetch') {
              throw apiErr;
            }
            console.warn('[auth]: Express JWT registration failed/offline. Trying Supabase or Mock fallback.', apiErr);
          }

          // 2. Try Supabase if configured
          if (isSupabaseConfigured && supabase) {
            const { data, error } = await supabase.auth.signUp({
              email,
              password,
              options: {
                data: {
                  name,
                  phone,
                  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
                }
              }
            });
            if (error) throw error;
            if (data?.user) {
              set({
                user: {
                  id: data.user.id,
                  name,
                  email,
                  phone,
                  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
                },
                loading: false
              });
              return true;
            }
          } else {
            // 3. Mock signup success
            await new Promise(resolve => setTimeout(resolve, 800));
            set({
              user: {
                id: `u-${Math.random().toString(36).substring(2, 7)}`,
                name,
                email,
                phone,
                avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
              },
              token: 'mock_jwt_token_for_new_user',
              loading: false
            });
            return true;
          }
          return false;
        } catch (err: any) {
          set({ error: err.message || 'Registration failed', loading: false });
          return false;
        }
      },

      logout: async () => {
        set({ loading: true });
        try {
          if (isSupabaseConfigured && supabase) {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
          }
        } catch (err) {
          console.error('[auth]: Signout error', err);
        } finally {
          set({ user: null, token: null, isAdmin: false, loading: false });
        }
      }
    }),
    {
      name: 'midways-auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAdmin: state.isAdmin })
    }
  )
);
