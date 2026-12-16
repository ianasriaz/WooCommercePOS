import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { checkSupabaseConfig, getSupabaseClient } from '../api/supabaseClient';
import { idbStorage } from './idb-storage';
import { usePosStore } from './usePosStore';

export const useAuthStore = create(
  persist(
    (set) => ({
      isLoggedIn: false,
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      licenseKey: null,
      storeUrl: null,
      wcConsumerKey: null,
      wcConsumerSecret: null,
      storeName: null,
      storePhone: '',
      storeAddress: '',
      isLoading: false,
      error: null,

      updateProfile: (phone, address) => {
        set({ storePhone: phone, storeAddress: address });
      },

      loginWithLicenseKey: async (key) => {
        set({ isLoading: true, error: null });
        try {
          const configStatus = checkSupabaseConfig();
          if (!configStatus.ok) {
            set({
              error: `${configStatus.message} Missing: ${configStatus.missing.join(', ') || 'none'}.`,
              isLoading: false,
            });
            return false;
          }

          const client = getSupabaseClient();
          const { data, error } = await client
            .from('licenses')
            .select('*')
            .eq('license_key', key)
            .maybeSingle();

          if (error) {
            console.error('Supabase Login Error:', error);
            const isNetworkError = !error.code && /fetch|network|failed to connect|timeout/i.test(error.message || '');
            const message = isNetworkError
              ? 'We could not connect to the licensing service. Check your internet connection and try again.'
              : 'The licensing service is temporarily unavailable. Please try again shortly.';
            set({ error: message, isLoading: false });
            return false;
          }

          if (!data) {
            set({ error: 'The license key is invalid. Check the key and try again.', isLoading: false });
            return false;
          }

          if (data.status !== 'active') {
            set({ error: 'License is suspended or inactive.', isLoading: false });
            return false;
          }

          set((state) => ({
            isLoggedIn: true,
            licenseKey: data.license_key,
            storeUrl: data.wc_url,
            wcConsumerKey: data.wc_consumer_key,
            wcConsumerSecret: data.wc_consumer_secret,
            storeName: data.store_name,
            // DO NOT OVERWRITE PHONE AND ADDRESS ON LOGIN if they already exist in local storage.
            // But since this is a set, it will preserve them if we don't overwrite them. 
            // Wait, zustand set merges shallowly, so we don't need to specify phone/address here.
            isLoading: false,
            error: null,
          }));
          return true;
        } catch (err) {
          console.error('Unexpected license login error:', err);
          set({ error: 'We could not complete sign-in. Please try again shortly.', isLoading: false });
          return false;
        }
      },

      logout: () => {
        usePosStore.getState().resetStore();
        set({
          isLoggedIn: false,
          licenseKey: null,
          storeUrl: null,
          wcConsumerKey: null,
          wcConsumerSecret: null,
          storeName: null,
        });
      },
    }),
    {
      name: 'pos-auth-store',
      storage: createJSONStorage(() => idbStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
