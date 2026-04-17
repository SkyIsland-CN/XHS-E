import AppShell from "@/components/AppShell"
import TaskComposer from "@/components/TaskComposer"
import TaskList from "@/components/TaskList"
import { useSettingsStore } from "@/stores/useSettingsStore"
import { maskSecret } from "@/utils/mask"

export default function Home() {
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl)
  const defaultCookie = useSettingsStore((s) => s.defaultCookie)
  const defaultProxy = useSettingsStore((s) => s.defaultProxy)
  const defaultIncludeComments = useSettingsStore((s) => s.defaultIncludeComments)
  const defaultMaxComments = useSettingsStore((s) => s.defaultMaxComments)

  return (
    <AppShell>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="text-sm font-semibold text-zinc-100">运行环境</div>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                <div className="text-xs text-zinc-400">API Base URL</div>
                <div className="mt-1 truncate text-sm text-zinc-200">
                  {apiBaseUrl || "（使用同源/代理）"}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                  <div className="text-xs text-zinc-400">默认 Cookie</div>
                  <div className="mt-1 truncate text-sm text-zinc-200">
                    {defaultCookie ? maskSecret(defaultCookie) : "（未设置）"}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                  <div className="text-xs text-zinc-400">默认 Proxy</div>
                  <div className="mt-1 truncate text-sm text-zinc-200">
                    {defaultProxy ? defaultProxy : "（未设置）"}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                  <div className="text-xs text-zinc-400">默认评论采集</div>
                  <div className="mt-1 truncate text-sm text-zinc-200">
                    {defaultIncludeComments ? "开启" : "关闭"}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                  <div className="text-xs text-zinc-400">默认评论数量</div>
                  <div className="mt-1 truncate text-sm text-zinc-200">
                    {defaultMaxComments}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <TaskComposer />
          </div>
        </div>

        <div className="lg:col-span-7">
          <TaskList />
        </div>
      </div>
    </AppShell>
  )
}
