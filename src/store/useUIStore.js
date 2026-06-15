/**
 * UI Store - Zustand store for UI state management
 * Manages modals, loading states, toasts, and navigation
 */
import { create } from 'zustand';
import { TABS } from '../utils/constants';

const useUIStore = create((set) => ({
  // State
  currentTab: TABS.CHATS,
  modalStates: {},
  loadingStates: {},
  toasts: [],

  // Actions
  setTab: (tab) => set({ currentTab: tab }),
  
  openModal: (modalName) => set((state) => ({
    modalStates: { ...state.modalStates, [modalName]: true }
  })),
  
  closeModal: (modalName) => set((state) => ({
    modalStates: { ...state.modalStates, [modalName]: false }
  })),
  
  toggleModal: (modalName) => set((state) => ({
    modalStates: { 
      ...state.modalStates, 
      [modalName]: !state.modalStates[modalName] 
    }
  })),
  
  closeAllModals: () => set({ modalStates: {} }),
  
  setLoading: (loadingName, isLoading) => set((state) => ({
    loadingStates: { ...state.loadingStates, [loadingName]: isLoading }
  })),
  
  addToast: (toast) => set((state) => ({
    toasts: [...state.toasts, { ...toast, id: Date.now() }]
  })),
  
  removeToast: (toastId) => set((state) => ({
    toasts: state.toasts.filter(toast => toast.id !== toastId)
  })),
  
  clearToasts: () => set({ toasts: [] })
}));

export default useUIStore;
