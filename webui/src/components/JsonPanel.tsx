import { useMemo } from "react"
import { Copy, Download } from "lucide-react"
import { cn } from "@/lib/utils"

export default function JsonPanel(props: { value: unknown; filename?: string }) {
  const text = useMemo(() => JSON.stringify(props.value, null, 2), [props.value])

  async function onCopy() {
    await navigator.clipboard.writeText(text)
  }

  function onDownload() {
    const blob = new Blob([text], { type: "application/json;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = props.filename || "data.json"
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="rounded-xl bg-zinc-950/40 ring-1 ring-zinc-800">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
        <div className="text-xs font-medium text-zinc-400">JSON</div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onCopy}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition",
              "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/70"
            )}
          >
            <Copy className="h-4 w-4" />
            复制
          </button>
          <button
            type="button"
            onClick={onDownload}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition",
              "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800 hover:bg-zinc-800/70"
            )}
          >
            <Download className="h-4 w-4" />
            下载
          </button>
        </div>
      </div>
      <pre className="max-h-[420px] overflow-auto p-3 text-xs leading-relaxed text-zinc-200">
        {text}
      </pre>
    </div>
  )
}

