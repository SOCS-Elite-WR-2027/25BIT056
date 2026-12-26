import { useState } from 'react'
import { Leaf, Menu, X, LayoutDashboard, LogOut } from 'lucide-react'
import { useAuth } from '../lib/authContext'

const PUBLIC_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Features', to: '/#features' },
  { label: 'Contact Us', to: '/#contact' },
]

export default function Navbar({ currentPath, navigate, onOpenAuth }) {
  const { user, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    setMobileOpen(false)
    await signOut()
    navigate('/')
  }

  const handleNav = (to) => {
    setMobileOpen(false)
    navigate(to)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
          aria-label="Progressa Home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emerald-500 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">Progressa</span>
        </button>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {PUBLIC_LINKS.map((link) => {
            const isActive =
              (link.to === '/' && currentPath === '/') ||
              (link.to === '/about' && currentPath === '/about')
            return (
              <button
                key={link.label}
                onClick={() => handleNav(link.to)}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-brand-600'
                }`}
              >
                {link.label}
              </button>
            )
          })}
          <button
            onClick={() => handleNav('/dashboard')}
            className={`ml-1 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              currentPath.startsWith('/dashboard')
                ? 'bg-emerald-50 text-emerald-700'
                : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>
        </nav>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <span className="max-w-[160px] truncate text-xs font-medium text-slate-600">
                {user.user_metadata?.full_name || user.email}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onOpenAuth('login')}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Log In
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {PUBLIC_LINKS.map((link) => {
              const isActive =
                (link.to === '/' && currentPath === '/') ||
                (link.to === '/about' && currentPath === '/about')
              return (
                <button
                  key={link.label}
                  onClick={() => handleNav(link.to)}
                  className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {link.label}
                </button>
              )
            })}
            <button
              onClick={() => handleNav('/dashboard')}
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
          </nav>

          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
            <button
              onClick={() => {
                setMobileOpen(false)
                onOpenAuth('login')
              }}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              Log In
            </button>
            <button
              onClick={() => {
                setMobileOpen(false)
                onOpenAuth('signup')
              }}
              className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Sign Up
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
