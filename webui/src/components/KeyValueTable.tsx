import { cn } from "@/lib/utils"

export default function KeyValueTable(props: { data: Record<string, unknown> }) {
  const entries = Object.entries(props.data)
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-zinc-800">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-zinc-900/60 text-xs text-zinc-400">
          <tr>
            <th className="w-40 px-3 py-2 font-medium">字段</th>
            <th className="px-3 py-2 font-medium">值</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 bg-zinc-950/40">
          {entries.map(([k, v]) => (
            <tr key={k} className={cn("align-top hover:bg-zinc-900/30")}>
              <td className="px-3 py-2 text-xs text-zinc-400">{k}</td>
              <td className="px-3 py-2 text-zinc-200">
                <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-200">
                  {typeof v === "string" ? v : JSON.stringify(v, null, 2)}
                </pre>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

