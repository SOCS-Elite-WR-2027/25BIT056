import {
  LayoutDashboard,
  FolderKanban,
  Activity,
  Database,
  UserCircle,
  ShieldCheck,
  Users,
  ListChecks,
  MessageSquare,
  FileBarChart2,
  Plus,
  X,
  Leaf,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck },
  { id: 'member', label: 'Member Dashboard', icon: Users },
  { id: 'initiatives', label: 'Initiatives', icon: FolderKanban },
  { id: 'tasks', label: 'Tasks', icon: ListChecks },
  { id: 'discussions', label: 'Discussions', icon: MessageSquare },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'activity', label: 'Activity Feed', icon: Activity },
  { id: 'profile', label: 'Profile', icon: UserCircle },
  { id: 'setup', label: 'Supabase Setup', icon: Database },
]

export default function Sidebar({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
  onNewClick,
  isSupabaseConfigured,
}) {
  const navContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emerald-500 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">Progressa</h1>
            <p className="text-xs text-slate-400">Community Tracker</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <button
          onClick={() => {
            setMobileOpen(false)
            onNewClick()
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500"
        >
          <Plus className="h-4 w-4" />
          New Initiative
        </button>
      </div>

      <nav className="mt-5 flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              onClick={() => {
                setActiveTab(id)
                setMobileOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </button>
          )
        })}
      </nav>

      <div className="m-3 rounded-xl border border-slate-800 bg-slate-800/50 p-3.5">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isSupabaseConfigured ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <span className="text-xs font-medium text-slate-200">
            {isSupabaseConfigured ? 'Supabase Connected' : 'Local Demo Mode'}
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
          {isSupabaseConfigured
            ? 'Synced live with your PostgreSQL database.'
            : 'Using local storage. Connect Supabase anytime in Setup.'}
        </p>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-xl">{navContent}</aside>
        </div>
      )}
    </>
  )
}
