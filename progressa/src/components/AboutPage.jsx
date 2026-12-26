import {
  Leaf,
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  Target,
  HeartHandshake,
  CheckCircle2,
  BarChart3,
  Users,
  ShieldCheck,
  Clock,
  Globe,
} from 'lucide-react'

const OBJECTIVES = [
  {
    number: '01',
    title: 'Centralize Initiative Planning',
    description:
      'Bring every neighborhood project, lead, timeline, and budget into one shared workspace instead of scattered spreadsheets and chat threads.',
  },
  {
    number: '02',
    title: 'Increase Transparency & Trust',
    description:
      'Give residents, donors, and partners clear visibility into milestones, funds allocated versus spent, and real-time completion percentages.',
  },
  {
    number: '03',
    title: 'Coordinate Volunteers Effortlessly',
    description:
      'Track volunteer counts per project, clarify ownership with assigned leads, and make it easy for new community members to contribute.',
  },
  {
    number: '04',
    title: 'Measure Real-World Impact',
    description:
      'Turn daily activity updates and completed milestones into clear dashboards and category summaries that prove what your community achieved.',
  },
]

const IMPORTANCE_POINTS = [
  {
    icon: Clock,
    title: 'Saves Organizer Time',
    description:
      'Automating progress calculations and status tracking frees volunteers to focus on action in the field instead of manual reporting.',
    tone: 'bg-brand-50 text-brand-600',
  },
  {
    icon: ShieldCheck,
    title: 'Builds Accountability',
    description:
      'Documented milestones, budgets, and updates ensure resources are used responsibly and commitments are followed through.',
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Users,
    title: 'Sustains Volunteer Engagement',
    description:
      'When people can visibly see how their effort moves a project from 20% to 100%, morale and long-term participation stay high.',
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    icon: BarChart3,
    title: 'Supports Smarter Decisions',
    description:
      'Spotting stalled or under-resourced initiatives early helps community leaders reallocate volunteers and funding where they matter most.',
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Globe,
    title: 'Scales Across Neighborhoods',
    description:
      'Whether managing a single street cleanup or a city-wide network of programs, structured PostgreSQL data grows cleanly with your needs.',
    tone: 'bg-violet-50 text-violet-600',
  },
  {
    icon: HeartHandshake,
    title: 'Strengthens Community Bonds',
    description:
      'Shared visibility turns isolated efforts into a unified movement where neighbors celebrate wins and solve challenges together.',
    tone: 'bg-rose-50 text-rose-600',
  },
]

export default function AboutPage({ onBackHome, onOpenAuth, onEnterDashboard }) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackHome}
              className="flex items-center gap-2.5 text-left"
              aria-label="Go to homepage"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emerald-500 text-white shadow-sm">
                <Leaf className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">Progressa</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Home</span>
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-block"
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
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white py-16 sm:py-24">
        <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
            About Progressa
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Built to turn community goodwill into{' '}
            <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">
              lasting progress.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Progressa is a modern platform for managing and tracking community initiatives—helping
            local leaders, nonprofits, and volunteers stay organized, transparent, and focused on
            measurable impact.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-t border-slate-100 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Compass className="h-6 w-6" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-widest text-brand-600">
              Our Mission
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Make community organizing simple, transparent, and accessible to everyone.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Our mission is to equip grassroots teams, civic groups, and neighborhood leaders with
              clear, reliable tools to plan initiatives, track milestones, coordinate volunteers,
              and share real progress—without needing complex enterprise software or technical
              expertise.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Eye className="h-6 w-6" />
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-widest text-emerald-600">
              Our Vision
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              A world where every local idea has the structure it needs to thrive.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              We envision connected communities where residents can easily see what projects are
              underway around them, trust how resources are spent, and step in to help—turning
              short-term volunteer energy into sustainable, long-term neighborhood growth.
            </p>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
              <Target className="h-4 w-4" />
              Our Objectives
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Four clear goals guiding everything we build
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every feature in Progressa is designed to directly support these core objectives for
              community initiative management.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {OBJECTIVES.map((obj) => (
              <div
                key={obj.number}
                className="flex gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-brand-200 hover:shadow-md"
              >
                <span className="text-3xl font-extrabold text-brand-200">{obj.number}</span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{obj.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{obj.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Importance in Managing Community Initiatives */}
      <section className="border-t border-slate-100 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Why It Matters
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              The importance of structured initiative management
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Great community ideas rarely fail from lack of passion—they stall from lack of
              coordination, visibility, and follow-through. Progressa bridges that gap.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {IMPORTANCE_POINTS.map(({ icon: Icon, title, description, tone }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
              >
                <div className={`inline-flex rounded-xl p-3 ${tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>

          {/* Tech & Reliability note */}
          <div className="mt-12 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h3 className="text-xl font-bold text-slate-900">
                  Built on a modern, dependable stack
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Progressa combines a responsive <strong>React.js</strong> and{' '}
                  <strong>Tailwind CSS</strong> interface with <strong>Supabase</strong> and{' '}
                  <strong>PostgreSQL</strong> so your community&apos;s data stays structured,
                  fast, and secure.
                </p>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-700">
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Relational PostgreSQL schema
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Row Level Security ready
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Mobile-first responsive design
                  </li>
                </ul>
              </div>
              <button
                onClick={onEnterDashboard}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500"
              >
                Explore Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 py-8 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Leaf className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-white">Progressa</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} Progressa. Community Initiative Tracker.</p>
          <button onClick={onBackHome} className="text-xs hover:text-white">
            Back to Home
          </button>
        </div>
      </footer>
    </div>
  )
}
