import { PropsWithChildren } from "react"
import TopNav from "@/components/TopNav"

export default function AppShell(props: PropsWithChildren) {
  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100">
      <TopNav />
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6">
        {props.children}
      </main>
    </div>
  )
}

