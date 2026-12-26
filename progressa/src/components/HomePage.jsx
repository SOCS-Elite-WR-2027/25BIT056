import { useState } from 'react'
import {
  Leaf,
  Menu,
  X,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Users,
  Target,
  ShieldCheck,
  MessageSquare,
  Calendar,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Target,
    title: 'Initiative & Milestone Tracking',
    description:
      'Break big community goals into actionable milestones and watch overall progress update automatically.',
    tone: 'bg-brand-50 text-brand-600',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Impact Dashboard',
    description:
      'Monitor active projects, completion rates, volunteer turnout, and category breakdowns at a glance.',
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    icon: Users,
    title: 'Volunteer Coordination',
    description:
      'Assign project leads, track volunteer counts per initiative, and keep every neighborhood team aligned.',
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: MessageSquare,
    title: 'Live Activity Feed',
    description:
      'Share quick field updates, celebrate completed milestones, and keep stakeholders informed in one stream.',
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Calendar,
    title: 'Budget & Timeline Clarity',
    description:
      'Compare allocated vs. spent budgets alongside target dates so projects finish on time and on budget.',
    tone: 'bg-violet-50 text-violet-600',
  },
  {
    icon: ShieldCheck,
    title: 'Powered by Supabase & PostgreSQL',
    description:
      'Built on reliable relational data with Row Level Security so your community records stay safe and synced.',
    tone: 'bg-rose-50 text-rose-600',
  },
]

const STATS = [
  { value: '120+', label: 'Active Initiatives' },
  { value: '3.4k', label: 'Community Volunteers' },
  { value: '94%', label: 'On-Time Milestones' },
  { value: '28', label: 'Partner Neighborhoods' },
]

export default function HomePage({ onOpenAuth, onEnterDashboard, onOpenAbout }) {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [contact, setContact] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  function handleContactSubmit(e) {
    e.preventDefault()
    if (!contact.name.trim() || !contact.email.trim() || !contact.message.trim()) return
    setSent(true)
    setContact({ name: '', email: '', message: '' })
    setTimeout(() => setSent(false), 5000)
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emerald-500 text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">Progressa</span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <button onClick={onOpenAbout} className="transition hover:text-brand-600">
              About Us
            </button>
            <a href="#features" className="transition hover:text-brand-600">
              Features
            </a>
            <a href="#contact" className="transition hover:text-brand-600">
              Contact Us
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Log In
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500"
            >
              Sign Up
            </button>
          </div>

          <button
            onClick={() => setMobileMenu((v) => !v)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-700">
              <button
                onClick={() => {
                  setMobileMenu(false)
                  onOpenAbout?.()
                }}
                className="text-left hover:text-brand-600"
              >
                About Us
              </button>
              <a href="#features" onClick={() => setMobileMenu(false)} className="hover:text-brand-600">
                Features
              </a>
              <a href="#contact" onClick={() => setMobileMenu(false)} className="hover:text-brand-600">
                Contact Us
              </a>
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => {
                    setMobileMenu(false)
                    onOpenAuth('login')
                  }}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Log In
                </button>
                <button
                  onClick={() => {
                    setMobileMenu(false)
                    onOpenAuth('signup')
                  }}
                  className="flex-1 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white"
      >
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Built for community leaders &amp; changemakers
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Turn local ideas into{' '}
              <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
                measurable impact.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Progressa helps neighborhoods, nonprofits, and civic teams plan initiatives, coordinate
              volunteers, track milestones, and share transparent progress—all in one modern hub.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                onClick={onEnterDashboard}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-500"
              >
                Explore Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              >
                Create Free Account
              </button>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200/80 pt-8 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Preview Card */}
          <div className="relative">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl shadow-slate-200/70">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Live Initiative Snapshot</p>
                  <h3 className="text-base font-bold text-slate-900">Urban Canopy Tree Planting</h3>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Active
                </span>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">Overall Completion</span>
                  <span className="font-bold text-brand-700">68%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-brand-600 to-emerald-500" />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {[
                  { title: 'Soil testing & site mapping', done: true },
                  { title: 'Procure 1,200 native saplings', done: true },
                  { title: 'Phase 1 planting in 3 parks', done: false },
                ].map((m) => (
                  <div
                    key={m.title}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2
                        className={`h-4 w-4 ${m.done ? 'text-emerald-500' : 'text-slate-300'}`}
                      />
                      <span className={m.done ? 'text-slate-500 line-through' : 'font-medium text-slate-800'}>
                        {m.title}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{m.done ? 'Done' : 'In progress'}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>42 active volunteers</span>
                <span className="font-semibold text-slate-700">Eastside &amp; Riverwalk</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="border-t border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">About Us</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Empowering communities to organize with clarity and trust.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Progressa was created for local organizers who were tired of juggling scattered
                spreadsheets, chat threads, and paper sign-up sheets. We believe every neighborhood
                initiative—whether planting a park, running a coding club, or expanding a food
                pantry—deserves simple, transparent tools.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Powered by React, Tailwind CSS, Supabase, and PostgreSQL, Progressa scales effortlessly
                from a single block committee to city-wide volunteer networks.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                {
                  title: 'Mission-First Design',
                  desc: 'Clean, accessible interfaces built for volunteers of every technical background.',
                },
                {
                  title: 'Full Transparency',
                  desc: 'Clear budgets, timelines, and live updates build lasting community trust.',
                },
                {
                  title: 'Real-Time Collaboration',
                  desc: 'Keep project leads, partners, and residents aligned on every milestone.',
                },
                {
                  title: 'Open & Extensible',
                  desc: 'Backed by standard PostgreSQL schemas you own and control in Supabase.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Features</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to run impactful initiatives
            </h2>
            <p className="mt-4 text-base text-slate-600">
              From initial planning to final reporting, Progressa brings your entire workflow into one
              responsive workspace.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description, tone }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
              >
                <div className={`inline-flex rounded-xl p-3 ${tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="border-t border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Contact Us</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Let&apos;s build a stronger community together.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Have questions about deploying Progressa for your neighborhood, nonprofit, or campus?
                Send us a message and our team will get back to you.
              </p>

              <div className="mt-8 space-y-4 text-sm text-slate-600">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <Mail className="h-4 w-4" />
                  </div>
                  <span>hello@progressa.org</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <Phone className="h-4 w-4" />
                  </div>
                  <span>+1 (555) 234-5678</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <span>Community Innovation Hub, Main Street</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
            >
              {sent && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  Thanks for reaching out! We&apos;ve received your message.
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Name *</label>
                <input
                  required
                  value={contact.name}
                  onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                <input
                  type="email"
                  required
                  value={contact.email}
                  onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
                <textarea
                  required
                  rows={4}
                  value={contact.message}
                  onChange={(e) => setContact((c) => ({ ...c, message: e.target.value }))}
                  placeholder="Tell us about your community initiative..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Leaf className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-white">Progressa</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} Progressa. Community Initiative Tracker.</p>
          <div className="flex gap-5 text-xs">
            <a href="#about" className="hover:text-white">About</a>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#contact" className="hover:text-white">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
