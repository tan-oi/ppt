"use client";

import { create } from "zustand";
import { persist, StorageValue } from "zustand/middleware";
import { DEFAULT_TEXT_MODEL, TEXT_MODELS, REPLICATE_MODELS } from "@/lib/const";

export interface ApiConfig {
  openrouterApiKey: string;
  replicateApiKey: string;
  openrouterModel: string;
  replicateModel: string;
}

interface ApiConfigState {
  config: ApiConfig;
  setOpenrouterApiKey: (key: string) => void;
  setReplicateApiKey: (key: string) => void;
  setOpenrouterModel: (model: string) => void;
  setReplicateModel: (model: string) => void;
  updateConfig: (config: Partial<ApiConfig>) => void;
  clearApiKeys: () => void;
  resetConfig: () => void;
}

const defaultConfig: ApiConfig = {
  openrouterApiKey: "",
  replicateApiKey: "",
  openrouterModel: DEFAULT_TEXT_MODEL,
  replicateModel: "google/nano-banana-2",
};

export const useApiConfigStore = create<ApiConfigState>()(
  persist(
    (set) => ({
      config: defaultConfig,
      setOpenrouterApiKey: (key: string) =>
        set((state) => ({
          config: { ...state.config, openrouterApiKey: key },
        })),
      setReplicateApiKey: (key: string) =>
        set((state) => ({
          config: { ...state.config, replicateApiKey: key },
        })),
      setOpenrouterModel: (model: string) =>
        set((state) => ({
          config: { ...state.config, openrouterModel: model },
        })),
      setReplicateModel: (model: string) =>
        set((state) => ({
          config: { ...state.config, replicateModel: model },
        })),
      updateConfig: (config: Partial<ApiConfig>) =>
        set((state) => ({
          config: { ...state.config, ...config },
        })),
      clearApiKeys: () =>
        set((state) => ({
          config: {
            ...state.config,
            openrouterApiKey: "",
            replicateApiKey: "",
          },
        })),
      resetConfig: () =>
        set({
          config: defaultConfig,
        }),
    }),
    {
      name: "api-config-storage",
      version: 3,
      migrate: (persistedState) => {
        const state = persistedState as ApiConfigState;
        return {
          ...state,
          config: {
            ...defaultConfig,
            replicateApiKey: state.config?.replicateApiKey ?? "",
            replicateModel:
              state.config?.replicateModel ?? defaultConfig.replicateModel,
          },
        };
      },
      storage: {
        getItem: (name): StorageValue<ApiConfigState> | null => {
          try {
            if (typeof window === "undefined") return null;

            const str = localStorage.getItem(name);
            if (!str) return null;

            const stored = JSON.parse(str) as StorageValue<ApiConfigState>;
            const config = stored.state?.config;
            if (config) {
              if (!TEXT_MODELS.some(({ value }) => value === config.openrouterModel)) {
                config.openrouterModel = defaultConfig.openrouterModel;
              }
              if (!REPLICATE_MODELS.some(({ value }) => value === config.replicateModel)) {
                config.replicateModel = defaultConfig.replicateModel;
              }
            }
            return stored;
          } catch (error) {
            console.error("Error reading API config:", error);
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            if (typeof window !== "undefined") {
              localStorage.setItem(name, JSON.stringify(value));
            }
          } catch (error) {
            console.error("Error saving API config:", error);
          }
        },
        removeItem: (name) => {
          try {
            if (typeof window !== "undefined") {
              localStorage.removeItem(name);
            }
          } catch (error) {
            console.error("Error removing API config:", error);
          }
        },
      },
    }
  )
);
