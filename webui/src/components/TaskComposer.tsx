import { useMemo, useState } from "react"
import { Play, Eraser, PlusCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTaskStore } from "@/stores/useTaskStore"
import { useSettingsStore } from "@/stores/useSettingsStore"

function splitUrls(input: string): string[] {
  return input
    .split(/\s+/g)
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseIndex(input: string): Array<string | number> | null {
  const raw = input.trim()
  if (!raw) return null
  const parts = raw.split(/[,\s]+/g).filter(Boolean)
  const values: Array<string | number> = []
  for (const p of parts) {
    const n = Number(p)
    if (Number.isFinite(n)) values.push(n)
    else values.push(p)
  }
  return values.length ? values : null
}

export default function TaskComposer() {
  const submit = useTaskStore((s) => s.submit)
  const settings = useSettingsStore()

  const [urlText, setUrlText] = useState("")
  const [preferDefaults, setPreferDefaults] = useState(true)
  const [download, setDownload] = useState(settings.defaultDownload)
  const [skip, setSkip] = useState(settings.defaultSkip)
  const [indexText, setIndexText] = useState("")
  const [cookie, setCookie] = useState("")
  const [proxy, setProxy] = useState("")
  const [includeComments, setIncludeComments] = useState(
    settings.defaultIncludeComments
  )
  const [maxComments, setMaxComments] = useState(settings.defaultMaxComments)
  const [includeNested, setIncludeNested] = useState(
    settings.defaultIncludeNested
  )
  const [submitting, setSubmitting] = useState(false)

  const urls = useMemo(() => splitUrls(urlText), [urlText])
  const index = useMemo(() => parseIndex(indexText), [indexText])

  async function onSubmit() {
    if (!urls.length) return
    setSubmitting(true)
    try {
      await submit({
        urls,
        preferDefaults,
        params: {
          download,
          skip,
          index,
          cookie: cookie.trim() ? cookie.trim() : undefined,
          proxy: proxy.trim() ? proxy.trim() : undefined,
          include_comments: includeComments,
          max_comments: Math.max(1, Math.floor(maxComments || 50)),
          include_nested: includeNested,
        },
      })
      setUrlText("")
    } finally {
      setSubmitting(false)
    }
  }

  function fillExamples() {
    setUrlText(
      [
        "https://www.xiaohongshu.com/explore/作品ID?xsec_token=XXX",
        "https://www.xiaohongshu.com/discovery/item/作品ID?xsec_token=XXX",
        "https://xhslink.com/分享码",
      ].join("\n")
    )
  }

  return (
    <section className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-zinc-100">创建任务</div>
          <div className="mt-1 text-xs text-zinc-400">
            支持多链接（空格/换行分隔）。开启评论采集会额外请求评论接口并明显增加耗时。
          </div>
        </div>
        <button
          type="button"
          onClick={fillExamples}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs transition",
            "bg-zinc-950/40 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800/60"
          )}
        >
          <PlusCircle className="h-4 w-4" />
          填充示例
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4">
        <div>
          <textarea
            value={urlText}
            onChange={(e) => setUrlText(e.target.value)}
            rows={5}
            placeholder="粘贴小红书作品链接（可多条）"
            className={cn(
              "w-full resize-none rounded-xl bg-zinc-950/50 px-3 py-2 text-sm text-zinc-100",
              "ring-1 ring-zinc-800 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
            )}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
            <div>已识别 {urls.length} 条链接</div>
            <button
              type="button"
              onClick={() => setUrlText("")}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 transition hover:bg-zinc-800/60 hover:text-zinc-300"
            >
              <Eraser className="h-3.5 w-3.5" />
              清空
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="flex items-center justify-between rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
            <span className="text-sm text-zinc-200">下载文件</span>
            <input
              type="checkbox"
              checked={download}
              onChange={(e) => setDownload(e.target.checked)}
              className="h-4 w-4 accent-emerald-400"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
            <span className="text-sm text-zinc-200">跳过已下载</span>
            <input
              type="checkbox"
              checked={skip}
              onChange={(e) => setSkip(e.target.checked)}
              className="h-4 w-4 accent-emerald-400"
            />
          </label>

          <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
            <div className="text-xs text-zinc-400">指定图片序号（可选）</div>
            <input
              value={indexText}
              onChange={(e) => setIndexText(e.target.value)}
              placeholder='例如: "1 3 5"'
              className="mt-1 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
            <input
              type="checkbox"
              checked={preferDefaults}
              onChange={(e) => setPreferDefaults(e.target.checked)}
              className="h-4 w-4 accent-emerald-400"
            />
            <div className="min-w-0">
              <div className="text-sm text-zinc-200">优先使用默认设置</div>
              <div className="text-xs text-zinc-500">
                当 cookie/proxy 未填时，使用设置页保存的默认值
              </div>
            </div>
          </label>

          <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800 md:col-span-2">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <div className="text-xs text-zinc-400">Cookie（可选）</div>
                <input
                  value={cookie}
                  onChange={(e) => setCookie(e.target.value)}
                  placeholder={
                    settings.defaultCookie ? "留空将使用默认 Cookie" : "可留空"
                  }
                  className="mt-1 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                />
              </div>
              <div>
                <div className="text-xs text-zinc-400">Proxy（可选）</div>
                <input
                  value={proxy}
                  onChange={(e) => setProxy(e.target.value)}
                  placeholder={
                    settings.defaultProxy
                      ? "留空将使用默认 Proxy"
                      : "例如 http://127.0.0.1:10808"
                  }
                  className="mt-1 w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={includeComments}
                  onChange={(e) => setIncludeComments(e.target.checked)}
                  className="h-4 w-4 accent-emerald-400"
                />
                <span className="text-sm text-zinc-200">采集评论</span>
              </label>

              <div className="flex items-center gap-2">
                <div className="text-xs text-zinc-400">最多</div>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={maxComments}
                  onChange={(e) => setMaxComments(Number(e.target.value))}
                  disabled={!includeComments}
                  className={cn(
                    "w-24 rounded-lg bg-zinc-950/40 px-2 py-1 text-sm text-zinc-100 ring-1 ring-zinc-800",
                    "focus:outline-none focus:ring-2 focus:ring-emerald-400/40",
                    !includeComments ? "opacity-50" : ""
                  )}
                />
                <div className="text-xs text-zinc-400">条</div>
                <label className="ml-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeNested}
                    onChange={(e) => setIncludeNested(e.target.checked)}
                    disabled={!includeComments}
                    className="h-4 w-4 accent-emerald-400"
                  />
                  <span className={cn("text-sm", includeComments ? "text-zinc-200" : "text-zinc-500")}>
                    包含楼中楼
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            disabled={submitting || urls.length === 0}
            onClick={onSubmit}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
              "bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/30",
              "hover:bg-emerald-400/20",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            <Play className="h-4 w-4" />
            {submitting ? "提交中…" : "提交任务"}
          </button>
        </div>
      </div>
    </section>
  )
}

