import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { persist } from "zustand/middleware";

import { AppwriteException, ID, Models } from "appwrite";
import { account } from "@/models/client/config";

export interface UserPrefs {
  reputation: number;
}

interface IAuthState {
  models: Models.Session | null;
  jwt: string | null;
  user: Models.User<Models.Preferences> | null;
  hydrated: boolean;

  setHydrated: (hydrated: boolean) => void;
  verifySession: () => Promise<void>;
  loading: boolean;
  error: AppwriteException | null;
  userPrefs: UserPrefs | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error: AppwriteException | null }>;
  createAccount: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error: AppwriteException | null }>;
  logout: () => Promise<void>;
  getUser: () => Promise<void>;
  updateUserPrefs: (prefs: UserPrefs) => void;
}

export const useAuthStore = create<IAuthState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      models: null,
      jwt: null,
      user: null,
      hydrated: false,
      loading: false,
      error: null,
      userPrefs: null,

      // Actions
      setHydrated: (hydrated: boolean) => {
        set((state) => {
          state.hydrated = hydrated;
        });
      },

      verifySession: async () => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const session = await account.getSession("current");
          const user = await account.get();

          set((state) => {
            state.models = session;
            state.user = user;
            state.loading = false;
          });
        } catch (error) {
          set((state) => {
            state.models = null;
            state.user = null;
            state.loading = false;
            state.error = error as AppwriteException;
          });
        }
      },

      login: async (
        email: string,
        password: string
      ): Promise<{ success: boolean; error: AppwriteException | null }> => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const session = await account.createEmailPasswordSession(
            email,
            password
          );
          const user = await account.get();

          set((state) => {
            state.models = session;
            state.user = user;
            state.loading = false;
            state.jwt = session.$id;
          });

          return { success: true, error: null };
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error as AppwriteException;
          });

          return { success: false, error: error as AppwriteException };
        }
      },

      createAccount: async (
        name: string,
        email: string,
        password: string
      ): Promise<{ success: boolean; error: AppwriteException | null }> => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          await account.create(ID.unique(), email, password, name);
          const session = await account.createEmailPasswordSession(
            email,
            password
          );
          const user = await account.get();

          set((state) => {
            state.models = session;
            state.user = user;
            state.loading = false;
            state.jwt = session.$id;
          });

          return { success: true, error: null };
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error as AppwriteException;
          });

          return { success: false, error: error as AppwriteException };
        }
      },

      logout: async () => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          await account.deleteSession("current");

          set((state) => {
            state.models = null;
            state.jwt = null;
            state.user = null;
            state.userPrefs = null;
            state.loading = false;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error as AppwriteException;
          });
        }
      },

      getUser: async () => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const user = await account.get();

          set((state) => {
            state.user = user;
            state.loading = false;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error as AppwriteException;
          });
        }
      },

      updateUserPrefs: (prefs: UserPrefs) => {
        set((state) => {
          state.userPrefs = prefs;
        });
      },
    })),
    {
      name: "auth",
      onRehydrateStorage(state) {
        return (state, error) => {
          if (!error && state) {
            state.hydrated = true;
          }
        };
      },
    }
  )
);
