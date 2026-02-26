import { create } from "zustand";
import type { AppState, Step, ParsedEndpoint, GeneratedFile, ServerConfig, AuthConfig, OpenAPISpec } from "@/types";
import { endpointKey } from "@/types";

const defaultServerConfig: ServerConfig = {
  name: "",
  description: "",
  transport: "stdio",
  baseUrl: "",
  timeout: 30000,
  customHeaders: {},
};

const defaultAuthConfig: AuthConfig = {
  schemes: [],
  selectedScheme: undefined,
};

export const useAppStore = create<AppState>((set, get) => ({
  // Step tracking
  currentStep: 1 as Step,
  setStep: (step: Step) => set({ currentStep: step }),

  // Step 1
  rawSpec: null,
  specVersion: null,
  specError: null,
  spec: null,
  setRawSpec: (raw: string) => set({ rawSpec: raw, specError: null }),
  setSpec: (spec: OpenAPISpec, version: string) =>
    set({ spec, specVersion: version, specError: null }),
  setSpecError: (error: string | null) => set({ specError: error }),

  // Step 2
  endpoints: [],
  selectedEndpoints: new Set<string>(),
  setEndpoints: (endpoints: ParsedEndpoint[]) => {
    const selected = new Set(endpoints.map(endpointKey));
    set({ endpoints, selectedEndpoints: selected });
  },
  toggleEndpoint: (key: string) => {
    const current = new Set(get().selectedEndpoints);
    if (current.has(key)) {
      current.delete(key);
    } else {
      current.add(key);
    }
    set({ selectedEndpoints: current });
  },
  selectAll: () => {
    set({ selectedEndpoints: new Set(get().endpoints.map(endpointKey)) });
  },
  deselectAll: () => {
    set({ selectedEndpoints: new Set() });
  },
  selectByTag: (tag: string) => {
    const current = new Set(get().selectedEndpoints);
    for (const ep of get().endpoints) {
      if (ep.tags.includes(tag)) current.add(endpointKey(ep));
    }
    set({ selectedEndpoints: current });
  },
  deselectByTag: (tag: string) => {
    const current = new Set(get().selectedEndpoints);
    for (const ep of get().endpoints) {
      if (ep.tags.includes(tag)) current.delete(endpointKey(ep));
    }
    set({ selectedEndpoints: current });
  },

  // Step 3
  serverConfig: defaultServerConfig,
  authConfig: defaultAuthConfig,
  updateServerConfig: (partial: Partial<ServerConfig>) =>
    set({ serverConfig: { ...get().serverConfig, ...partial } }),
  setAuthConfig: (config: AuthConfig) => set({ authConfig: config }),

  // Step 4
  generatedFiles: [],
  setGeneratedFiles: (files: GeneratedFile[]) => set({ generatedFiles: files }),
  selectedFile: null,
  setSelectedFile: (path: string | null) => set({ selectedFile: path }),

  // Reset
  reset: () =>
    set({
      currentStep: 1,
      rawSpec: null,
      specVersion: null,
      specError: null,
      spec: null,
      endpoints: [],
      selectedEndpoints: new Set(),
      serverConfig: defaultServerConfig,
      authConfig: defaultAuthConfig,
      generatedFiles: [],
      selectedFile: null,
    }),
}));
