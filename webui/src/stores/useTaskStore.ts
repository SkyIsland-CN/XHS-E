import { create } from "zustand"
import type { ExtractParams, Task } from "@/types/xhs"
import { readJson, writeJson } from "@/utils/storage"
import { createId } from "@/utils/id"
import { postDetail } from "@/utils/xhsApi"
import { useSettingsStore } from "@/stores/useSettingsStore"

const TASKS_KEY = "xhs_webui_tasks_v1"
const MAX_TASKS = 80

type TaskState = {
  tasks: Task[]
}

type TaskActions = {
  submit: (input: {
    urls: string[]
    params: Omit<ExtractParams, "url">
    preferDefaults: boolean
  }) => Promise<void>
  retry: (taskId: string) => Promise<void>
  remove: (taskId: string) => void
  clear: () => void
  getById: (taskId: string) => Task | undefined
}

function persist(tasks: Task[]) {
  writeJson(TASKS_KEY, tasks)
}

function clamp(tasks: Task[]): Task[] {
  return tasks.slice(0, MAX_TASKS)
}

export const useTaskStore = create<TaskState & TaskActions>((set, get) => {
  const initial = readJson<Task[]>(TASKS_KEY, [])

  return {
    tasks: initial,
    getById: (taskId) => get().tasks.find((t) => t.id === taskId),
    clear: () =>
      set(() => {
        persist([])
        return { tasks: [] }
      }),
    remove: (taskId) =>
      set((state) => {
        const next = state.tasks.filter((t) => t.id !== taskId)
        persist(next)
        return { tasks: next }
      }),
    submit: async ({ urls, params, preferDefaults }) => {
      const cleanUrls = urls.map((u) => u.trim()).filter(Boolean)
      if (!cleanUrls.length) return

      const settings = useSettingsStore.getState()
      const mergedParams = preferDefaults
        ? {
            ...params,
            cookie: params.cookie ?? settings.defaultCookie,
            proxy: params.proxy ?? settings.defaultProxy,
            download: params.download ?? settings.defaultDownload,
            skip: params.skip ?? settings.defaultSkip,
            include_comments:
              params.include_comments ?? settings.defaultIncludeComments,
            max_comments: params.max_comments ?? settings.defaultMaxComments,
            include_nested: params.include_nested ?? settings.defaultIncludeNested,
          }
        : params

      const baseUrl = settings.apiBaseUrl

      const tasks: Task[] = cleanUrls.map((url) => ({
        id: createId("task"),
        createdAt: Date.now(),
        url,
        params: mergedParams,
        status: "running" as Task["status"],
      }))

      set((state) => {
        const next = clamp([...tasks, ...state.tasks])
        persist(next)
        return { tasks: next }
      })

      await Promise.all(
        tasks.map(async (task) => {
          try {
            const payload: ExtractParams = {
              url: task.url,
              ...task.params,
            }
            const response = await postDetail(baseUrl, payload)
            set((state) => {
              const next = state.tasks.map((t) =>
                t.id === task.id
                  ? {
                      ...t,
                      status: (response.data
                        ? "success"
                        : "error") as Task["status"],
                      message: response.message,
                      response,
                      error: response.data ? undefined : response.message,
                    }
                  : t
              )
              persist(next)
              return { tasks: next }
            })
          } catch (e) {
            const err = e as { message?: string }
            set((state) => {
              const next = state.tasks.map((t) =>
                t.id === task.id
                  ? {
                      ...t,
                      status: "error" as Task["status"],
                      error: err?.message || "请求失败",
                    }
                  : t
              )
              persist(next)
              return { tasks: next }
            })
          }
        })
      )
    },
    retry: async (taskId) => {
      const task = get().tasks.find((t) => t.id === taskId)
      if (!task) return

      set((state) => {
        const next = state.tasks.map((t) =>
          t.id === taskId
            ? { ...t, status: "running" as Task["status"], error: undefined }
            : t
        )
        persist(next)
        return { tasks: next }
      })

      const settings = useSettingsStore.getState()
      const baseUrl = settings.apiBaseUrl

      try {
        const payload: ExtractParams = {
          url: task.url,
          ...task.params,
        }
        const response = await postDetail(baseUrl, payload)
        set((state) => {
          const next = state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: (response.data
                    ? "success"
                    : "error") as Task["status"],
                  message: response.message,
                  response,
                  error: response.data ? undefined : response.message,
                }
              : t
          )
          persist(next)
          return { tasks: next }
        })
      } catch (e) {
        const err = e as { message?: string }
        set((state) => {
          const next = state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: "error" as Task["status"],
                  error: err?.message || "请求失败",
                }
              : t
          )
          persist(next)
          return { tasks: next }
        })
      }
    },
  }
})

