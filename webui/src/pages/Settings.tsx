import { useMemo, useState } from "react"
import {
  CheckCircle2,
  XCircle,
  PlugZap,
  ShieldAlert,
  Trash2,
} from "lucide-react"
import AppShell from "@/components/AppShell"
import { cn } from "@/lib/utils"
import { useSettingsStore } from "@/stores/useSettingsStore"
import { maskSecret } from "@/utils/mask"

type ConnState =
  | { status: "idle" }
  | { status: "testing" }
  | { status: "ok"; message: string }
  | { status: "fail"; message: string }

export default function Settings() {
  const apiBaseUrl = useSettingsStore((s) => s.apiBaseUrl)
  const defaultCookie = useSettingsStore((s) => s.defaultCookie)
  const defaultProxy = useSettingsStore((s) => s.defaultProxy)
  const defaultDownload = useSettingsStore((s) => s.defaultDownload)
  const defaultSkip = useSettingsStore((s) => s.defaultSkip)
  const defaultIncludeComments = useSettingsStore((s) => s.defaultIncludeComments)
  const defaultMaxComments = useSettingsStore((s) => s.defaultMaxComments)
  const defaultIncludeNested = useSettingsStore((s) => s.defaultIncludeNested)

  const setApiBaseUrl = useSettingsStore((s) => s.setApiBaseUrl)
  const setDefaultCookie = useSettingsStore((s) => s.setDefaultCookie)
  const setDefaultProxy = useSettingsStore((s) => s.setDefaultProxy)
  const setDefaultDownload = useSettingsStore((s) => s.setDefaultDownload)
  const setDefaultSkip = useSettingsStore((s) => s.setDefaultSkip)
  const setDefaultIncludeComments = useSettingsStore(
    (s) => s.setDefaultIncludeComments
  )
  const setDefaultMaxComments = useSettingsStore((s) => s.setDefaultMaxComments)
  const setDefaultIncludeNested = useSettingsStore(
    (s) => s.setDefaultIncludeNested
  )
  const reset = useSettingsStore((s) => s.reset)

  const [showCookie, setShowCookie] = useState(false)
  const [conn, setConn] = useState<ConnState>({ status: "idle" })

  const cookiePreview = useMemo(
    () => (defaultCookie ? maskSecret(defaultCookie) : "（未设置）"),
    [defaultCookie]
  )

  async function testConnection() {
    setConn({ status: "testing" })
    try {
      const endpoint = apiBaseUrl ? `${apiBaseUrl}/docs` : "/docs"
      const resp = await fetch(endpoint, { method: "GET", redirect: "follow" })
      if (!resp.ok && resp.type !== "opaqueredirect") {
        setConn({ status: "fail", message: `HTTP ${resp.status}` })
        return
      }
      setConn({ status: "ok", message: "连接成功" })
    } catch (e) {
      const err = e as { message?: string }
      setConn({ status: "fail", message: err?.message || "连接失败" })
    }
  }

  return (
    <AppShell>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <section className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-zinc-100">后端连接</div>
                <div className="mt-1 text-xs text-zinc-400">
                  留空表示使用同源路径（开发期由 Vite 代理到 127.0.0.1:5556）。
                </div>
              </div>
              <button
                type="button"
                onClick={testConnection}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
                  "bg-zinc-950/40 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/60",
                  conn.status === "testing" ? "opacity-60" : ""
                )}
              >
                <PlugZap className="h-4 w-4" />
                {conn.status === "testing" ? "测试中…" : "测试连接"}
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
              <div className="text-xs text-zinc-400">API Base URL</div>
              <input
                value={apiBaseUrl}
                onChange={(e) => setApiBaseUrl(e.target.value)}
                placeholder="例如 http://127.0.0.1:5556（可留空）"
                className="mt-1 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
              />
            </div>

            <div className="mt-3">
              {conn.status === "ok" ? (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200 ring-1 ring-emerald-400/20">
                  <CheckCircle2 className="h-4 w-4" />
                  {conn.message}
                </div>
              ) : null}
              {conn.status === "fail" ? (
                <div className="flex items-center gap-2 rounded-xl bg-rose-400/10 px-3 py-2 text-sm text-rose-200 ring-1 ring-rose-400/20">
                  <XCircle className="h-4 w-4" />
                  {conn.message}
                </div>
              ) : null}
            </div>
          </section>

          <section className="mt-4 rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="text-sm font-semibold text-zinc-100">默认参数</div>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-zinc-400">Cookie</div>
                  <button
                    type="button"
                    onClick={() => setShowCookie((v) => !v)}
                    className="text-xs text-zinc-400 transition hover:text-zinc-200"
                  >
                    {showCookie ? "隐藏" : "显示"}
                  </button>
                </div>
                <input
                  value={defaultCookie}
                  onChange={(e) => setDefaultCookie(e.target.value)}
                  placeholder="可留空"
                  className={cn(
                    "mt-1 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none",
                    showCookie
                      ? ""
                      : "text-transparent caret-zinc-100 [text-shadow:0_0_0_rgb(228_228_231)]"
                  )}
                />
                <div className="mt-1 text-xs text-zinc-500">
                  预览：{cookiePreview}
                </div>
              </div>

              <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                <div className="text-xs text-zinc-400">Proxy</div>
                <input
                  value={defaultProxy}
                  onChange={(e) => setDefaultProxy(e.target.value)}
                  placeholder="例如 http://127.0.0.1:10808"
                  className="mt-1 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="flex items-center justify-between rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                  <span className="text-sm text-zinc-200">默认下载文件</span>
                  <input
                    type="checkbox"
                    checked={defaultDownload}
                    onChange={(e) => setDefaultDownload(e.target.checked)}
                    className="h-4 w-4 accent-emerald-400"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                  <span className="text-sm text-zinc-200">默认跳过已下载</span>
                  <input
                    type="checkbox"
                    checked={defaultSkip}
                    onChange={(e) => setDefaultSkip(e.target.checked)}
                    className="h-4 w-4 accent-emerald-400"
                  />
                </label>
              </div>

              <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={defaultIncludeComments}
                      onChange={(e) => setDefaultIncludeComments(e.target.checked)}
                      className="h-4 w-4 accent-emerald-400"
                    />
                    <span className="text-sm text-zinc-200">默认采集评论</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <div className="text-xs text-zinc-400">最多</div>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={defaultMaxComments}
                      onChange={(e) => setDefaultMaxComments(Number(e.target.value))}
                      disabled={!defaultIncludeComments}
                      className={cn(
                        "w-24 rounded-lg bg-zinc-950/40 px-2 py-1 text-sm text-zinc-100 ring-1 ring-zinc-800",
                        "focus:outline-none focus:ring-2 focus:ring-emerald-400/40",
                        !defaultIncludeComments ? "opacity-50" : ""
                      )}
                    />
                    <div className="text-xs text-zinc-400">条</div>
                    <label className="ml-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={defaultIncludeNested}
                        onChange={(e) => setDefaultIncludeNested(e.target.checked)}
                        disabled={!defaultIncludeComments}
                        className="h-4 w-4 accent-emerald-400"
                      />
                      <span
                        className={cn(
                          "text-sm",
                          defaultIncludeComments ? "text-zinc-200" : "text-zinc-500"
                        )}
                      >
                        包含楼中楼
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-6">
          <section className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/10 text-amber-200 ring-1 ring-amber-400/20">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-zinc-100">安全提示</div>
                <div className="mt-1 text-sm text-zinc-400">
                  Cookie 仅保存于浏览器本地存储。建议只在可信环境使用，并定期清理；UI 默认不完整显示 Cookie。
                </div>
              </div>
            </div>
          </section>

          <section className="mt-4 rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-zinc-100">重置</div>
                <div className="mt-1 text-xs text-zinc-400">
                  清空设置并恢复默认值（不会影响后端 Volume 数据）。
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
                  "bg-rose-400/10 text-rose-200 ring-1 ring-rose-400/20 hover:bg-rose-400/15"
                )}
              >
                <Trash2 className="h-4 w-4" />
                清空设置
              </button>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  )
}

