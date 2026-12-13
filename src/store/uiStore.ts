import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UIState, Screen } from '../types/music';

interface UIStore extends UIState {
  setCurrentScreen: (screen: Screen) => void;
  setMiniPlayerVisible: (visible: boolean) => void;
  setMiniPlayerExpanded: (expanded: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: (modalId: string) => void;
  closeAllModals: () => void;
  openSheet: (sheetId: string, data?: any) => void;
  closeSheet: (sheetId: string) => void;
  addToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  reset: () => void;
}

const initialState: UIState = {
  currentScreen: 'home',
  miniPlayerVisible: true,
  miniPlayerExpanded: false,
  modals: {},
  sheets: {},
  toasts: [],
};

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCurrentScreen: (screen) => set({ currentScreen: screen }),

      setMiniPlayerVisible: (visible) => set({ miniPlayerVisible: visible }),

      setMiniPlayerExpanded: (expanded) => set({ miniPlayerExpanded: expanded }),

      openModal: (modalId) => set((state) => ({
        modals: { ...state.modals, [modalId]: true },
      })),

      closeModal: (modalId) => set((state) => {
        const newModals = { ...state.modals };
        delete newModals[modalId];
        return { modals: newModals };
      }),

      closeAllModals: () => set({ modals: {} }),

      openSheet: (sheetId, data) => set((state) => ({
        sheets: { ...state.sheets, [sheetId]: { open: true, data } },
      })),

      closeSheet: (sheetId) => set((state) => {
        const newSheets = { ...state.sheets };
        delete newSheets[sheetId];
        return { sheets: newSheets };
      }),

      addToast: (message, type = 'info') => {
        const id = Math.random().toString(36).slice(2);
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }],
        }));
        return id;
      },

      removeToast: (id) => set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      })),

      clearToasts: () => set({ toasts: [] }),

      reset: () => set(initialState),
    }),
    {
      name: 'ui-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        miniPlayerVisible: state.miniPlayerVisible,
        currentScreen: state.currentScreen,
      }),
    }
  )
);