import { Link, useParams } from "react-router-dom"
import { ArrowLeft, RotateCcw, MessageSquareText } from "lucide-react"
import AppShell from "@/components/AppShell"
import JsonPanel from "@/components/JsonPanel"
import KeyValueTable from "@/components/KeyValueTable"
import { cn } from "@/lib/utils"
import { useTaskStore } from "@/stores/useTaskStore"
import { formatTime } from "@/utils/format"

export default function Detail() {
  const { taskId } = useParams()
  const task = useTaskStore((s) => (taskId ? s.getById(taskId) : undefined))
  const retry = useTaskStore((s) => s.retry)

  if (!task) {
    return (
      <AppShell>
        <div className="rounded-2xl bg-zinc-900/40 p-6 ring-1 ring-zinc-800">
          <div className="text-sm font-semibold text-zinc-100">任务不存在</div>
          <div className="mt-2 text-sm text-zinc-400">
            该任务可能已被清空或删除。
          </div>
          <div className="mt-4">
            <Link
              to="/"
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
                "bg-zinc-950/40 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/60"
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              返回工作台
            </Link>
          </div>
        </div>
      </AppShell>
    )
  }

  const data = task.response?.data || null
  const comments =
    data && typeof data === "object"
      ? ((data as Record<string, unknown>)["评论数据"] as unknown)
      : null
  const commentCount = Array.isArray(comments) ? comments.length : 0

  const summary: Record<string, unknown> = {}
  if (data && typeof data === "object") {
    const get = (k: string) => (data as Record<string, unknown>)[k]
    const pick = ["作品ID", "作品类型", "作者昵称", "作者ID", "作品标题", "发布时间", "评论数量"]
    for (const k of pick) {
      const v = get(k)
      if (v !== undefined) summary[k] = v
    }
    if (commentCount) summary["已采集评论数"] = commentCount
  }

  return (
    <AppShell>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-zinc-500">{formatTime(task.createdAt)}</div>
          <div className="mt-1 text-lg font-semibold text-zinc-100">
            作品详情
          </div>
          <div className="mt-1 max-w-3xl break-all text-sm text-zinc-300">
            {task.url}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
              "bg-zinc-950/40 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/60"
            )}
          >
            <ArrowLeft className="h-4 w-4" />
            返回
          </Link>
          <button
            type="button"
            onClick={() => retry(task.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
              "bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-400/30 hover:bg-emerald-400/20"
            )}
          >
            <RotateCcw className="h-4 w-4" />
            重试
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="text-sm font-semibold text-zinc-100">结果概览</div>
            <div className="mt-3 grid grid-cols-1 gap-3">
              <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                <div className="text-xs text-zinc-400">状态</div>
                <div className="mt-1 text-sm text-zinc-200">{task.status}</div>
              </div>
              <div className="rounded-xl bg-zinc-950/40 px-3 py-2 ring-1 ring-zinc-800">
                <div className="text-xs text-zinc-400">message</div>
                <div className="mt-1 text-sm text-zinc-200">
                  {task.message || task.error || "—"}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="text-sm font-semibold text-zinc-100">请求参数</div>
            <div className="mt-3 rounded-xl bg-zinc-950/40 p-3 ring-1 ring-zinc-800">
              <pre className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-200">
                {JSON.stringify({ url: task.url, ...task.params }, null, 2)}
              </pre>
            </div>
          </div>

          {Object.keys(summary).length ? (
            <div className="mt-4 rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
              <div className="text-sm font-semibold text-zinc-100">关键字段</div>
              <div className="mt-3">
                <KeyValueTable data={summary} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="text-sm font-semibold text-zinc-100">结构化数据</div>
            <div className="mt-3">
              {data ? (
                <KeyValueTable data={data} />
              ) : (
                <div className="text-sm text-zinc-500">无 data</div>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-zinc-900/40 p-4 ring-1 ring-zinc-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-zinc-300" />
                <div className="text-sm font-semibold text-zinc-100">评论数据</div>
              </div>
              <div className="text-xs text-zinc-400">
                {commentCount ? `已采集 ${commentCount} 条` : "未采集"}
              </div>
            </div>
            <div className="mt-3">
              {commentCount ? (
                <JsonPanel
                  value={comments}
                  filename={`${task.id}.comments.json`}
                />
              ) : (
                <div className="text-sm text-zinc-500">
                  该任务未开启评论采集，或后端未返回评论数据。
                </div>
              )}
            </div>
          </div>

          <div className="mt-4">
            <JsonPanel
              value={task.response || { message: task.message, error: task.error }}
              filename={`${task.id}.json`}
            />
          </div>
        </div>
      </div>
    </AppShell>
  )
}

