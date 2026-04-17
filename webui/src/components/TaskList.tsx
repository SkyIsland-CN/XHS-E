import { Link } from "react-router-dom"
import {
  Copy,
  RotateCcw,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTaskStore } from "@/stores/useTaskStore"
import type { Task } from "@/types/xhs"
import { formatTime } from "@/utils/format"

function StatusPill(props: { status: Task["status"] }) {
  const { status } = props

  const meta =
    status === "running"
      ? {
          label: "运行中",
          cls: "bg-sky-400/15 text-sky-200 ring-sky-400/30",
          icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />,
        }
      : status === "success"
        ? {
            label: "成功",
            cls: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30",
            icon: <CheckCircle2 className="h-3.5 w-3.5" />,
          }
        : status === "error"
          ? {
              label: "失败",
              cls: "bg-rose-400/15 text-rose-200 ring-rose-400/30",
              icon: <XCircle className="h-3.5 w-3.5" />,
            }
          : {
              label: "待处理",
              cls: "bg-zinc-400/10 text-zinc-300 ring-zinc-500/30",
              icon: null,
            }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs ring-1",
        meta.cls
      )}
    >
      {meta.icon}
      {meta.label}
    </span>
  )
}

function toRequestJson(task: Task) {
  return JSON.stringify(
    {
      url: task.url,
      ...task.params,
    },
    null,
    2
  )
}

export default function TaskList() {
  const tasks = useTaskStore((s) => s.tasks)
  const retry = useTaskStore((s) => s.retry)
  const remove = useTaskStore((s) => s.remove)
  const clear = useTaskStore((s) => s.clear)

  async function copyTask(task: Task) {
    await navigator.clipboard.writeText(toRequestJson(task))
  }

  return (
    <section className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-zinc-100">任务列表</div>
          <div className="mt-1 text-xs text-zinc-400">
            仅保留最近 {tasks.length} 条（本地存储）
          </div>
        </div>
        <button
          type="button"
          onClick={clear}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs transition",
            "bg-zinc-950/40 text-zinc-300 ring-1 ring-zinc-800 hover:bg-zinc-800/60"
          )}
        >
          <Trash2 className="h-4 w-4" />
          清空
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-700/70 bg-zinc-950/30 px-4 py-8 text-center text-sm text-zinc-500">
            还没有任务。先在上方粘贴链接并提交。
          </div>
        ) : null}

        {tasks.map((t) => (
          <div
            key={t.id}
            className={cn(
              "rounded-xl bg-zinc-950/40 p-3 ring-1 ring-zinc-800",
              t.status === "success" ? "ring-emerald-400/15" : "",
              t.status === "error" ? "ring-rose-400/15" : ""
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <StatusPill status={t.status} />
                  <div className="text-xs text-zinc-500">
                    {formatTime(t.createdAt)}
                  </div>
                </div>
                <div className="mt-2 truncate text-sm text-zinc-200">
                  {t.url}
                </div>
                <div className="mt-1 max-h-10 overflow-hidden text-xs text-zinc-400">
                  {t.message || t.error || "—"}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Link
                  to={`/detail/${t.id}`}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition",
                    "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/70"
                  )}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => retry(t.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition",
                    "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/70"
                  )}
                  aria-label="重试"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => copyTask(t)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition",
                    "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/70"
                  )}
                  aria-label="复制请求"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(t.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition",
                    "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/70"
                  )}
                  aria-label="删除"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

