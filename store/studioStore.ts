import { create } from "zustand";
import { IChatMessage } from "@/interfaces/diagram.interface";

type AppView = "preview" | "code" | null;

interface IStudioState {
  messages: IChatMessage[];
  loading: boolean;
  appCode: string | null;
  appView: AppView;
  appBuilding: boolean;
  iframeKey: number;
}

interface IStudioActions {
  pushMessage: (m: IChatMessage) => void;
  setLoading: (v: boolean) => void;
  setAppCode: (code: string | null) => void;
  setAppView: (v: AppView) => void;
  setAppBuilding: (v: boolean) => void;
  reloadIframe: () => void;
}

export const useStudioStore = create<IStudioState & IStudioActions>((set) => ({
  messages: [],
  loading: false,
  appCode: null,
  appView: null,
  appBuilding: false,
  iframeKey: 0,
  pushMessage: (m) => set((s) => ({ messages: [...s.messages, m] })),
  setLoading: (loading) => set({ loading }),
  setAppCode: (appCode) => set({ appCode }),
  setAppView: (appView) => set({ appView }),
  setAppBuilding: (appBuilding) => set({ appBuilding }),
  reloadIframe: () => set((s) => ({ iframeKey: s.iframeKey + 1 })),
}));
