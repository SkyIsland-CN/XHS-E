import type { ReactNode } from "react"
import { NavLink } from "react-router-dom"
import { LayoutGrid, Settings as SettingsIcon, Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/hooks/useTheme"

function NavItem(props: { to: string; label: string; icon: ReactNode }) {
  return (
    <NavLink
      to={props.to}
      className={({ isActive }) =>
        cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition",
          "hover:bg-zinc-800/70",
          isActive ? "bg-zinc-800 text-zinc-50" : "text-zinc-300"
        )
      }
    >
      <span className="text-zinc-200">{props.icon}</span>
      <span>{props.label}</span>
    </NavLink>
  )
}

export default function TopNav() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-800/70 bg-zinc-950/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 ring-1 ring-zinc-800">
            <span className="text-sm font-semibold tracking-wide">XHS</span>
          </div>
          <div className="leading-tight">
            <div className="font-['Fraunces'] text-sm font-semibold text-zinc-100">
              XHS Web UI
            </div>
            <div className="text-xs text-zinc-400">前后端分离控制台</div>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <NavItem to="/" label="工作台" icon={<LayoutGrid className="h-4 w-4" />} />
          <NavItem
            to="/settings"
            label="设置"
            icon={<SettingsIcon className="h-4 w-4" />}
          />
          <button
            type="button"
            onClick={toggleTheme}
            className={cn(
              "ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full transition",
              "bg-zinc-900 text-zinc-200 ring-1 ring-zinc-800",
              "hover:bg-zinc-800/70"
            )}
            aria-label="切换主题"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  )
}

