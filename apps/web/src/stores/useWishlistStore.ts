import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from './useAuthStore';

interface WishlistState {
  items: string[]; // List of product IDs
  loading: boolean;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      loading: false,

      fetchWishlist: async () => {
        set({ loading: true });
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
          const userId = useAuthStore.getState().user?.id || 'u-rohan';
          const token = useAuthStore.getState().token;
          
          const headers: Record<string, string> = {
            'x-user-id': userId
          };
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }

          const response = await fetch(`${apiUrl}/api/wishlist`, { headers });
          if (response.ok) {
            const resJson = await response.json();
            if (resJson.success && resJson.data) {
              const productIds = resJson.data.map((item: any) => item.product_id);
              set({ items: productIds });
            }
          }
        } catch (err) {
          console.warn('[wishlistStore]: Failed to fetch wishlist from API. Using local persistence.', err);
        } finally {
          set({ loading: false });
        }
      },

      toggleWishlist: async (productId) => {
        // Optimistic UI update
        const currentItems = get().items;
        const exists = currentItems.includes(productId);
        const updatedItems = exists
          ? currentItems.filter(id => id !== productId)
          : [...currentItems, productId];
        
        set({ items: updatedItems });

        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
          const userId = useAuthStore.getState().user?.id || 'u-rohan';
          const token = useAuthStore.getState().token;

          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'x-user-id': userId
          };
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }

          const response = await fetch(`${apiUrl}/api/wishlist`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ productId })
          });
          
          if (response.ok) {
            const resJson = await response.json();
            if (resJson.success) {
              // Ensure we align with server state
              const getHeaders: Record<string, string> = {
                'x-user-id': userId
              };
              if (token) {
                getHeaders['Authorization'] = `Bearer ${token}`;
              }
              const updatedWishlist = await fetch(`${apiUrl}/api/wishlist`, {
                headers: getHeaders
              });
              if (updatedWishlist.ok) {
                const resJson2 = await updatedWishlist.json();
                if (resJson2.success && resJson2.data) {
                  const productIds = resJson2.data.map((item: any) => item.product_id);
                  set({ items: productIds });
                }
              }
            }
          }
        } catch (err) {
          console.warn('[wishlistStore]: Failed to sync toggle with API. Local state saved.', err);
        }
      },

      isWishlisted: (productId) => {
        return get().items.includes(productId);
      }
    }),
    {
      name: 'midways-wishlist-storage',
      partialize: (state) => ({ items: state.items }) // Only persist the list of product IDs
    }
  )
);
