import { create } from "zustand"
import { readJson, writeJson } from "@/utils/storage"
import { normalizeBaseUrl } from "@/utils/format"

const SETTINGS_KEY = "xhs_webui_settings_v1"

export type SettingsState = {
  apiBaseUrl: string
  defaultCookie: string
  defaultProxy: string
  defaultDownload: boolean
  defaultSkip: boolean
  defaultIncludeComments: boolean
  defaultMaxComments: number
  defaultIncludeNested: boolean
}

type SettingsActions = {
  setApiBaseUrl: (value: string) => void
  setDefaultCookie: (value: string) => void
  setDefaultProxy: (value: string) => void
  setDefaultDownload: (value: boolean) => void
  setDefaultSkip: (value: boolean) => void
  setDefaultIncludeComments: (value: boolean) => void
  setDefaultMaxComments: (value: number) => void
  setDefaultIncludeNested: (value: boolean) => void
  reset: () => void
}

const defaultState: SettingsState = {
  apiBaseUrl: "",
  defaultCookie: "",
  defaultProxy: "",
  defaultDownload: false,
  defaultSkip: false,
  defaultIncludeComments: false,
  defaultMaxComments: 50,
  defaultIncludeNested: false,
}

export const useSettingsStore = create<SettingsState & SettingsActions>((set, get) => {
  const initial = readJson<SettingsState>(SETTINGS_KEY, defaultState)

  function persist(next: Partial<SettingsState>) {
    const merged = { ...get(), ...next }
    const snapshot: SettingsState = {
      apiBaseUrl: merged.apiBaseUrl,
      defaultCookie: merged.defaultCookie,
      defaultProxy: merged.defaultProxy,
      defaultDownload: merged.defaultDownload,
      defaultSkip: merged.defaultSkip,
      defaultIncludeComments: merged.defaultIncludeComments,
      defaultMaxComments: merged.defaultMaxComments,
      defaultIncludeNested: merged.defaultIncludeNested,
    }
    writeJson(SETTINGS_KEY, snapshot)
  }

  return {
    ...defaultState,
    ...initial,
    setApiBaseUrl: (value) =>
      set(() => {
        const v = normalizeBaseUrl(value)
        persist({ apiBaseUrl: v })
        return { apiBaseUrl: v }
      }),
    setDefaultCookie: (value) =>
      set(() => {
        persist({ defaultCookie: value })
        return { defaultCookie: value }
      }),
    setDefaultProxy: (value) =>
      set(() => {
        persist({ defaultProxy: value })
        return { defaultProxy: value }
      }),
    setDefaultDownload: (value) =>
      set(() => {
        persist({ defaultDownload: value })
        return { defaultDownload: value }
      }),
    setDefaultSkip: (value) =>
      set(() => {
        persist({ defaultSkip: value })
        return { defaultSkip: value }
      }),
    setDefaultIncludeComments: (value) =>
      set(() => {
        persist({ defaultIncludeComments: value })
        return { defaultIncludeComments: value }
      }),
    setDefaultMaxComments: (value) =>
      set(() => {
        const n = Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 50
        persist({ defaultMaxComments: n })
        return { defaultMaxComments: n }
      }),
    setDefaultIncludeNested: (value) =>
      set(() => {
        persist({ defaultIncludeNested: value })
        return { defaultIncludeNested: value }
      }),
    reset: () =>
      set(() => {
        writeJson(SETTINGS_KEY, defaultState)
        return { ...defaultState }
      }),
  }
})

