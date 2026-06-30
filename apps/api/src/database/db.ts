import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Environment variables are loaded by index.ts via require('dotenv').config() before this module evaluates.
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Debug: log what was actually read (redact the key for security)
console.log(`[db]: SUPABASE_URL = "${SUPABASE_URL}"`);
console.log(`[db]: SUPABASE_SERVICE_ROLE_KEY = "${SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY.substring(0, 20) + '...' : '(empty)'}"`);

// Check if credentials are valid/active (i.e. not the default placeholder values)
const isSupabaseConfigured = 
  SUPABASE_URL && 
  SUPABASE_URL !== 'https://your-project.supabase.co' && 
  SUPABASE_SERVICE_ROLE_KEY && 
  SUPABASE_SERVICE_ROLE_KEY !== 'your-supabase-service-role-key';

if (!isSupabaseConfigured) {
  console.warn('[db]: WARNING - Supabase credentials are missing or using defaults. The application requires a valid Supabase connection to function.');
}

// Clients
export const supabase: SupabaseClient | null = isSupabaseConfigured 
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } }) 
  : null;

if (supabase) {
  console.log('[db]: Connected to Supabase Engine');
}

// Interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  avatar?: string;
  created_at?: string;
}

export interface Address {
  id: string;
  user_id?: string | null;
  name: string;
  street_address: string;
  city: string;
  state: string;
  zip_code: string;
  latitude?: number | null;
  longitude?: number | null;
  created_at?: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string | null;
  address_id?: string | null;
  delivery_date: string;
  delivery_time: string;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  gst: number;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  flavor?: string;
  weight?: number;
  is_eggless?: boolean;
  message?: string;
}

export interface Payment {
  id: string;
  order_id?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  razorpay_signature?: string | null;
  amount: number;
  status: string;
  method?: string | null;
  created_at?: string;
}

export interface WishlistItem {
  id: string;
  user_id?: string | null;
  product_id: string;
  created_at?: string;
}

export interface TrackingEvent {
  id: string;
  order_id: string;
  status: string;
  message: string;
  event_time?: string;
}

const requireSupabase = () => {
  if (!supabase) throw new Error("Supabase is not configured. Check environment variables.");
  return supabase;
};

// DB Methods Wrapper
export const db = {
  // --- USERS ---
  async getUserByEmail(email: string): Promise<User | null> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('users').select('*').eq('email', email).maybeSingle();
    if (error) throw error;
    return data;
  },

  async getAdminByEmail(email: string): Promise<any | null> {
    const sb = requireSupabase();
    // Fetch from admin_users joined with role name if roles table has records
    const { data, error } = await sb.from('admin_users').select('*, roles(name)').eq('email', email).maybeSingle();
    if (error && error.code !== 'PGRST116') throw error;
    
    if (data) {
      // Format response to match user object with role details
      return {
        id: data.id,
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.roles?.name || 'Super Admin',
        isActive: data.is_active
      };
    }
    return null;
  },

  async getUserById(id: string): Promise<User | null> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('users').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  },

  async createUser(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
    const sb = requireSupabase();
    // Let the database generate the UUID
    const { data, error } = await sb.from('users').insert({
      name: user.name,
      email: user.email,
      password: user.password,
      phone: user.phone,
      avatar: user.avatar
    }).select().single();
    if (error) throw error;
    return data;
  },

  // --- ADDRESSES ---
  async getAddresses(userId: string): Promise<Address[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('addresses').select('*').eq('user_id', userId);
    if (error) throw error;
    return data || [];
  },

  async createAddress(address: Omit<Address, 'id' | 'created_at'>): Promise<Address> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('addresses').insert({
      user_id: address.user_id,
      name: address.name,
      street_address: address.street_address,
      city: address.city,
      state: address.state,
      zip_code: address.zip_code,
      latitude: address.latitude,
      longitude: address.longitude
    }).select().single();
    if (error) throw error;
    return data;
  },

  // --- ORDERS ---
  async getOrders(userId: string): Promise<Order[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async getOrderById(id: string): Promise<Order | null> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('orders').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  },

  async createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('orders').insert({
      order_number: order.order_number,
      user_id: order.user_id,
      address_id: order.address_id,
      delivery_date: order.delivery_date,
      delivery_time: order.delivery_time,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery_fee: order.delivery_fee,
      gst: order.gst,
      total_amount: order.total_amount,
      status: order.status,
      payment_status: order.payment_status
    }).select().single();
    if (error) throw error;
    return data;
  },

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  // --- ORDER ITEMS ---
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('order_items').select('*').eq('order_id', orderId);
    if (error) throw error;
    return data || [];
  },

  async createOrderItems(items: Omit<OrderItem, 'id'>[]): Promise<OrderItem[]> {
    const sb = requireSupabase();
    // Let the database generate UUIDs
    const { data, error } = await sb.from('order_items').insert(items).select();
    if (error) throw error;
    return data || [];
  },

  // --- PAYMENTS ---
  async createPayment(payment: Omit<Payment, 'id' | 'created_at'>): Promise<Payment> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('payments').insert({
      order_id: payment.order_id,
      razorpay_order_id: payment.razorpay_order_id,
      razorpay_payment_id: payment.razorpay_payment_id,
      razorpay_signature: payment.razorpay_signature,
      amount: payment.amount,
      status: payment.status,
      method: payment.method
    }).select().single();
    if (error) throw error;
    return data;
  },

  async getPaymentByRazorpayOrderId(razorpayOrderId: string): Promise<Payment | null> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('payments').select('*').eq('razorpay_order_id', razorpayOrderId).maybeSingle();
    if (error) throw error;
    return data;
  },

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('payments').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  // --- WISHLIST ---
  async getWishlist(userId: string): Promise<WishlistItem[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('wishlist').select('*').eq('user_id', userId);
    if (error) throw error;
    return data || [];
  },

  async toggleWishlistItem(userId: string, productId: string): Promise<{ action: 'added' | 'removed', item?: WishlistItem }> {
    const sb = requireSupabase();
    const { data: existing, error: checkError } = await sb.from('wishlist').select('*').eq('user_id', userId).eq('product_id', productId).maybeSingle();
    if (checkError) throw checkError;

    if (existing) {
      const { error: deleteError } = await sb.from('wishlist').delete().eq('id', existing.id);
      if (deleteError) throw deleteError;
      return { action: 'removed' };
    } else {
      const { data, error: insertError } = await sb.from('wishlist').insert({ user_id: userId, product_id: productId }).select().single();
      if (insertError) throw insertError;
      return { action: 'added', item: data };
    }
  },

  // --- TRACKING EVENTS ---
  async getTrackingEvents(orderId: string): Promise<TrackingEvent[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('tracking_events').select('*').eq('order_id', orderId).order('event_time', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async createTrackingEvent(event: Omit<TrackingEvent, 'id' | 'event_time'>): Promise<TrackingEvent> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('tracking_events').insert({
      order_id: event.order_id,
      status: event.status,
      message: event.message
    }).select().single();
    if (error) throw error;
    return data;
  },

  // --- PRODUCTS ---
  // The products table schema uses: slug, name, description, base_price, images (JSONB), 
  // category_id (UUID FK), is_featured, is_active, stock_status
  // The frontend sends: name, price, category (string slug), description, image (single URL)
  // We bridge the gap here by mapping fields.
  async getProducts(): Promise<any[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('products').select('*, categories(slug, name)');
    if (error) {
      // If the join fails (no FK in schema cache), fall back to simple query
      const { data: plain, error: plainError } = await sb.from('products').select('*');
      if (plainError) throw plainError;
      // Map schema fields to what frontend expects
      return (plain || []).map(p => ({
        id: p.id,
        name: p.name,
        description: p.description || '',
        price: Number(p.base_price),
        base_price: Number(p.base_price),
        image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : '',
        images: p.images || [],
        category: p.category_slug || '',
        category_id: p.category_id,
        slug: p.slug,
        rating: p.rating || 5,
        reviews: p.reviews || 0,
        tag: p.tag || '',
        is_featured: p.is_featured,
        is_active: p.is_active,
        stock_status: p.stock_status,
        created_at: p.created_at,
        updated_at: p.updated_at
      }));
    }
    // With category join
    return (data || []).map(p => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      price: Number(p.base_price),
      base_price: Number(p.base_price),
      image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : '',
      images: p.images || [],
      category: p.categories?.slug || p.category_slug || '',
      category_id: p.category_id,
      slug: p.slug,
      rating: p.rating || 5,
      reviews: p.reviews || 0,
      tag: p.tag || '',
      is_featured: p.is_featured,
      is_active: p.is_active,
      stock_status: p.stock_status,
      created_at: p.created_at,
      updated_at: p.updated_at
    }));
  },

  async createProduct(product: any): Promise<any> {
    const sb = requireSupabase();
    // Generate a URL-safe slug from the product name
    const slug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') 
                 + '-' + Math.floor(1000 + Math.random() * 9000);
    
    // Look up category_id from category slug if provided
    let categoryId = product.category_id || null;
    if (!categoryId && product.category) {
      const { data: cat } = await sb.from('categories').select('id').eq('slug', product.category).maybeSingle();
      categoryId = cat?.id || null;
    }
    
    const insertData: any = {
      slug,
      name: product.name,
      description: product.description || '',
      base_price: product.price || product.base_price || 0,
      images: product.image ? [product.image] : (product.images || []),
      category_id: categoryId,
      is_featured: product.is_featured || false,
      is_active: true,
      stock_status: product.stock_status || 'In Stock'
    };

    const { data, error } = await sb.from('products').insert(insertData).select().single();
    if (error) throw error;
    
    // Return in the format the frontend expects
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      price: Number(data.base_price),
      image: Array.isArray(data.images) && data.images.length > 0 ? data.images[0] : '',
      images: data.images,
      category: product.category || '',
      slug: data.slug,
      rating: 5,
      reviews: 0,
      tag: '',
      is_featured: data.is_featured,
      is_active: data.is_active,
      stock_status: data.stock_status,
      created_at: data.created_at
    };
  },

  async updateProduct(id: string, updates: any): Promise<any> {
    const sb = requireSupabase();
    
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.price !== undefined) updateData.base_price = updates.price;
    if (updates.base_price !== undefined) updateData.base_price = updates.base_price;
    if (updates.image !== undefined) updateData.images = [updates.image];
    if (updates.images !== undefined) updateData.images = updates.images;
    if (updates.is_featured !== undefined) updateData.is_featured = updates.is_featured;
    if (updates.is_active !== undefined) updateData.is_active = updates.is_active;
    if (updates.stock_status !== undefined) updateData.stock_status = updates.stock_status;
    if (updates.category !== undefined) {
      const { data: cat } = await sb.from('categories').select('id').eq('slug', updates.category).maybeSingle();
      updateData.category_id = cat?.id || null;
    }
    updateData.updated_at = new Date().toISOString();

    const { data, error } = await sb.from('products').update(updateData).eq('id', id).select().single();
    if (error) throw error;
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      price: Number(data.base_price),
      image: Array.isArray(data.images) && data.images.length > 0 ? data.images[0] : '',
      images: data.images,
      category: updates.category || '',
      slug: data.slug,
      rating: 5,
      reviews: 0,
      tag: '',
      is_featured: data.is_featured,
      is_active: data.is_active,
      stock_status: data.stock_status,
      created_at: data.created_at,
      updated_at: data.updated_at
    };
  },

  async deleteProduct(id: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) throw error;
  },

  // --- CATEGORIES ---
  async getCategories(): Promise<any[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('categories').select('*').order('sort_order', { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async createCategory(category: any): Promise<any> {
    const sb = requireSupabase();
    const slug = category.slug || category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const { data, error } = await sb.from('categories').insert({
      slug,
      name: category.name,
      description: category.description || '',
      image: category.image || '',
      sort_order: category.sort_order || 0,
      is_active: category.is_active !== false
    }).select().single();
    if (error) throw error;
    return data;
  },

  async updateCategory(id: string, updates: any): Promise<any> {
    const sb = requireSupabase();
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.slug !== undefined) updateData.slug = updates.slug;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.image !== undefined) updateData.image = updates.image;
    if (updates.sort_order !== undefined) updateData.sort_order = updates.sort_order;
    if (updates.is_active !== undefined) updateData.is_active = updates.is_active;
    
    const { data, error } = await sb.from('categories').update(updateData).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteCategory(id: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('categories').delete().eq('id', id);
    if (error) throw error;
  },

  // --- CMS ---
  async getCmsContent(page: string): Promise<any> {
    try {
      const sb = requireSupabase();
      const { data, error } = await sb.from('cms_content').select('*').eq('page', page).maybeSingle();
      if (error && error.code !== 'PGRST116') throw error;
      if (data) return data;
      // If table exists but no page data, return empty object
      return { page, content: {} };
    } catch (dbErr: any) {
      console.warn(`[db]: cms_content fetch failed, falling back to local storage. Error: ${dbErr?.message || dbErr}`);
      const fallbackPath = path.join(__dirname, 'cms_fallback.json');
      if (fs.existsSync(fallbackPath)) {
        try {
          const raw = fs.readFileSync(fallbackPath, 'utf-8');
          const cmsData = JSON.parse(raw);
          return { page, content: cmsData[page] || {} };
        } catch (fileErr) {
          console.error('[db]: Error reading local cms_fallback.json:', fileErr);
        }
      }
      return { page, content: {} };
    }
  },

  async updateCmsContent(page: string, content: any): Promise<any> {
    try {
      const sb = requireSupabase();
      const { data, error } = await sb.from('cms_content').upsert({ page, content, updated_at: new Date().toISOString() }, { onConflict: 'page' }).select().single();
      if (error) throw error;
      return data;
    } catch (dbErr: any) {
      console.warn(`[db]: cms_content update failed, falling back to local storage. Error: ${dbErr?.message || dbErr}`);
      const fallbackPath = path.join(__dirname, 'cms_fallback.json');
      let cmsData: any = {};
      if (fs.existsSync(fallbackPath)) {
        try {
          const raw = fs.readFileSync(fallbackPath, 'utf-8');
          cmsData = JSON.parse(raw);
        } catch (fileErr) {
          console.error('[db]: Error reading local cms_fallback.json for update:', fileErr);
        }
      }
      cmsData[page] = content;
      try {
        fs.writeFileSync(fallbackPath, JSON.stringify(cmsData, null, 2), 'utf-8');
        return { page, content };
      } catch (fileErr) {
        console.error('[db]: Error writing to local cms_fallback.json:', fileErr);
        throw new Error('Failed to update CMS content (local fallback failed)');
      }
    }
  }
};
