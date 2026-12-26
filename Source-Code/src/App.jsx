import { useEffect, useMemo, useState } from 'react'
import { Menu, Search, Plus, Send, CheckCircle2, Database, Copy, Check } from 'lucide-react'
import Sidebar from './components/Sidebar'
import StatCards from './components/StatCards'
import AnalyticsCharts from './components/AnalyticsCharts'
import InitiativeCard from './components/InitiativeCard'
import InitiativesTable from './components/InitiativesTable'
import InitiativeDetailPage from './components/InitiativeDetailPage'
import TaskManagementPage from './components/TaskManagementPage'
import DiscussionPage from './components/DiscussionPage'
import ReportsPage from './components/ReportsPage'
import InitiativeModal from './components/InitiativeModal'
import DetailDrawer from './components/DetailDrawer'
import HomePage from './components/HomePage'
import AboutPage from './components/AboutPage'
import RegisterPage from './components/RegisterPage'
import ProfilePage from './components/ProfilePage'
import AdminDashboard from './components/AdminDashboard'
import MemberDashboard from './components/MemberDashboard'
import AuthModal from './components/AuthModal'
import Navbar from './components/Navbar'
import NotificationBell from './components/NotificationBell'
import { useRouter } from './lib/router'
import { useAuth } from './lib/authContext'
import { isSupabaseConfigured } from './lib/supabase'
import { CATEGORIES, STATUSES } from './lib/seedData'
import {
  fetchInitiatives,
  createInitiative,
  updateInitiative,
  deleteInitiative,
  addMilestone,
  toggleMilestone,
  fetchUpdates,
  createUpdate,
} from './lib/dataService'

export default function App() {
  const { path, navigate } = useRouter()
  const { signOut } = useAuth()
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' })
  const [mobileOpen, setMobileOpen] = useState(false)

  const detailId = path.startsWith('/initiatives/') ? path.split('/initiatives/')[1] : null
  const detailInitiative = useMemo(
    () => (detailId ? initiatives.find((i) => i.id === detailId) || null : null),
    [initiatives, detailId]
  )

  const activeTab =
    detailId
      ? 'initiative_detail'
      : path === '/admin'
        ? 'admin'
        : path === '/member'
          ? 'member'
          : path === '/initiatives'
            ? 'initiatives'
            : path === '/tasks'
              ? 'tasks'
              : path === '/discussions'
                ? 'discussions'
                : path === '/reports'
                  ? 'reports'
                  : path === '/activity'
                    ? 'activity'
                    : path === '/profile'
                      ? 'profile'
                      : path === '/setup'
                        ? 'setup'
                        : 'dashboard'

  const setActiveTab = (tab) => {
    const map = {
      dashboard: '/dashboard',
      admin: '/admin',
      member: '/member',
      initiatives: '/initiatives',
      tasks: '/tasks',
      discussions: '/discussions',
      reports: '/reports',
      activity: '/activity',
      profile: '/profile',
      setup: '/setup',
    }
    navigate(map[tab] || '/dashboard')
  }
  const [initiatives, setInitiatives] = useState([])
  const [updates, setUpdates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [districtFilter, setDistrictFilter] = useState('All')
  const [cityFilter, setCityFilter] = useState('All')
  const [communityFilter, setCommunityFilter] = useState('All')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

  const [updateForm, setUpdateForm] = useState({ author_name: '', initiative_id: '', message: '' })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const [initData, updData] = await Promise.all([fetchInitiatives(), fetchUpdates()])
        setInitiatives(initData)
        setUpdates(updData)
      } catch (err) {
        setError(err.message || 'Failed to load data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const selectedInitiative = useMemo(
    () => initiatives.find((i) => i.id === selectedId) || null,
    [initiatives, selectedId]
  )

  const districts = useMemo(
    () => [...new Set(initiatives.map((i) => i.district).filter(Boolean))],
    [initiatives]
  )
  const cities = useMemo(
    () => [...new Set(initiatives.map((i) => i.city).filter(Boolean))],
    [initiatives]
  )
  const communities = useMemo(
    () => [...new Set(initiatives.map((i) => i.community).filter(Boolean))],
    [initiatives]
  )

  const filteredInitiatives = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initiatives.filter((item) => {
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.lead_name || '').toLowerCase().includes(q) ||
        (item.location || '').toLowerCase().includes(q)
      const matchCategory = categoryFilter === 'All' || item.category === categoryFilter
      const matchStatus = statusFilter === 'All' || item.status === statusFilter
      const matchDistrict = districtFilter === 'All' || item.district === districtFilter
      const matchCity = cityFilter === 'All' || item.city === cityFilter
      const matchCommunity = communityFilter === 'All' || item.community === communityFilter
      return matchQuery && matchCategory && matchStatus && matchDistrict && matchCity && matchCommunity
    })
  }, [initiatives, search, categoryFilter, statusFilter, districtFilter, cityFilter, communityFilter])

  async function handleSaveInitiative(form) {
    if (editingItem) {
      const updated = await updateInitiative(editingItem.id, form)
      setInitiatives((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
    } else {
      const created = await createInitiative(form)
      setInitiatives((prev) => [created, ...prev])
    }
    setEditingItem(null)
  }

  async function handleDeleteInitiative(id) {
    await deleteInitiative(id)
    setInitiatives((prev) => prev.filter((i) => i.id !== id))
    setSelectedId(null)
  }

  async function handleToggleMilestone(initiativeId, milestoneId, completed) {
    const updated = await toggleMilestone(initiativeId, milestoneId, completed)
    setInitiatives((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  }

  async function handleAddMilestone(initiativeId, title, dueDate) {
    const updated = await addMilestone(initiativeId, title, dueDate)
    setInitiatives((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  }

  async function handlePostUpdate(e) {
    e.preventDefault()
    if (!updateForm.author_name.trim() || !updateForm.message.trim()) return
    const target = initiatives.find((i) => i.id === updateForm.initiative_id)
    const created = await createUpdate({
      ...updateForm,
      initiative_title: target?.title || 'General',
    })
    setUpdates((prev) => [created, ...prev])
    setUpdateForm({ author_name: '', initiative_id: '', message: '' })
  }

  const copyEnv = () => {
    navigator.clipboard.writeText(
      'VITE_SUPABASE_URL=https://your-project-ref.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key-here'
    )
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const categoryBreakdown = CATEGORIES.map((cat) => {
    const items = initiatives.filter((i) => i.category === cat)
    const avg = items.length
      ? Math.round(items.reduce((s, i) => s + (Number(i.progress) || 0), 0) / items.length)
      : 0
    return { cat, count: items.length, avg }
  })

  const handleOpenAuth = (mode) => {
    if (mode === 'signup') {
      navigate('/register')
    } else {
      setAuthModal({ open: true, mode: 'login' })
    }
  }

  if (path === '/register') {
    return (
      <>
        <RegisterPage
          onNavigate={navigate}
          onOpenLogin={() => {
            navigate('/')
            setAuthModal({ open: true, mode: 'login' })
          }}
          onSuccess={() => navigate('/dashboard')}
        />
        <AuthModal
          open={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onSuccess={() => navigate('/dashboard')}
        />
      </>
    )
  }

  if (path === '/about') {
    return (
      <>
        <Navbar
          currentPath={path}
          navigate={navigate}
          onOpenAuth={handleOpenAuth}
        />
        <AboutPage
          onBackHome={() => navigate('/')}
          onOpenAuth={handleOpenAuth}
          onEnterDashboard={() => navigate('/dashboard')}
        />
        <AuthModal
          open={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onSuccess={() => navigate('/dashboard')}
        />
      </>
    )
  }

  if (path === '/' || path === '') {
    return (
      <>
        <Navbar
          currentPath={path}
          navigate={navigate}
          onOpenAuth={handleOpenAuth}
        />
        <HomePage
          onOpenAuth={handleOpenAuth}
          onEnterDashboard={() => navigate('/dashboard')}
          onOpenAbout={() => navigate('/about')}
        />
        <AuthModal
          open={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onSuccess={() => navigate('/dashboard')}
        />
      </>
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onNewClick={() => {
          setEditingItem(null)
          setModalOpen(true)
        }}
        isSupabaseConfigured={isSupabaseConfigured}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                {activeTab === 'dashboard' && 'Community Overview'}
                {activeTab === 'admin' && 'Admin Dashboard'}
                {activeTab === 'member' && 'Member Dashboard'}
                {activeTab === 'initiatives' && 'Initiatives Directory'}
                {activeTab === 'initiative_detail' && 'Initiative Details'}
                {activeTab === 'tasks' && 'Task Management'}
                {activeTab === 'discussions' && 'Community Discussions'}
                {activeTab === 'reports' && 'Reports & CSV Export'}
                {activeTab === 'activity' && 'Activity Feed'}
                {activeTab === 'profile' && 'My Profile'}
                {activeTab === 'setup' && 'Supabase & PostgreSQL Setup'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell
              initiatives={initiatives}
              updates={updates}
              onSelectInitiative={(id) => navigate(`/initiatives/${id}`)}
            />
            <button
              onClick={() => navigate('/')}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Home
            </button>
            <button
              onClick={() => {
                setEditingItem(null)
                setModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Initiative</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading initiatives...
            </div>
          ) : activeTab === 'dashboard' ? (
            <div className="space-y-6">
              <StatCards initiatives={initiatives} />

              <AnalyticsCharts
                initiatives={initiatives}
                onSelectInitiative={(id) => setSelectedId(id)}
              />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">Progress by Category</h3>
                    <span className="text-xs text-slate-500">{initiatives.length} total</span>
                  </div>
                  <div className="mt-4 space-y-4">
                    {categoryBreakdown.map(({ cat, count, avg }) => (
                      <div key={cat}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {cat} <span className="text-slate-400">({count})</span>
                          </span>
                          <span className="font-semibold text-slate-900">{avg}%</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-brand-600 transition-all"
                            style={{ width: `${avg}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900">Recent Updates</h3>
                  <div className="mt-4 space-y-4">
                    {updates.slice(0, 4).map((u) => (
                      <div key={u.id} className="border-l-2 border-brand-500 pl-3">
                        <p className="text-xs font-semibold text-slate-900">{u.author_name}</p>
                        <p className="text-[11px] font-medium text-brand-600">{u.initiative_title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{u.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Featured Initiatives</h3>
                  <button
                    onClick={() => setActiveTab('initiatives')}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    View all →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {initiatives.slice(0, 3).map((item) => (
                    <InitiativeCard
                      key={item.id}
                      initiative={item}
                      onSelect={(i) => setSelectedId(i.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'admin' ? (
            <AdminDashboard
              initiatives={initiatives}
              onSelectInitiative={(id) => setSelectedId(id)}
            />
          ) : activeTab === 'member' ? (
            <MemberDashboard
              initiatives={initiatives}
              updates={updates}
              onSelectInitiative={(id) => setSelectedId(id)}
            />
          ) : activeTab === 'initiative_detail' ? (
            <InitiativeDetailPage
              initiative={detailInitiative}
              updates={updates}
              onBack={() => navigate('/initiatives')}
              onEdit={(item) => {
                setEditingItem(item)
                setModalOpen(true)
              }}
              onDelete={async (id) => {
                await handleDeleteInitiative(id)
                navigate('/initiatives')
              }}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
              onPostUpdate={async (payload) => {
                const created = await createUpdate(payload)
                setUpdates((prev) => [created, ...prev])
              }}
              onUpdateProgress={async ({
                initiativeId,
                initiativeTitle,
                progress,
                status,
                updateDate,
                description,
                authorName,
              }) => {
                const updated = await updateInitiative(initiativeId, { progress, status })
                setInitiatives((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
                const created = await createUpdate({
                  initiative_id: initiativeId,
                  initiative_title: initiativeTitle,
                  author_name: authorName,
                  message: `[${progress}% • ${status} • ${updateDate}] ${description}`,
                })
                setUpdates((prev) => [created, ...prev])
              }}
            />
          ) : activeTab === 'initiatives' ? (
            <div className="space-y-5">
              <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search initiatives, leads, or locations..."
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                    >
                      <option value="All">All Categories</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                    >
                      <option value="All">All Statuses</option>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* District, City & Community Filters */}
                <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-3">
                  <select
                    value={districtFilter}
                    onChange={(e) => setDistrictFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="All">All Districts</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <select
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="All">All Cities</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={communityFilter}
                    onChange={(e) => setCommunityFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="All">All Communities</option>
                    {communities.map((cm) => (
                      <option key={cm} value={cm}>{cm}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Location-Wise Initiative Statistics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Districts Covered
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{districts.length}</p>
                  <p className="text-xs text-slate-500">
                    {filteredInitiatives.length} matching initiative{filteredInitiatives.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Cities Covered
                  </p>
                  <p className="mt-1 text-2xl font-bold text-brand-700">{cities.length}</p>
                  <p className="text-xs text-slate-500">Active municipalities</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Communities Engaged
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-700">{communities.length}</p>
                  <p className="text-xs text-slate-500">Local partner groups</p>
                </div>
              </div>

              {filteredInitiatives.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <p className="text-sm font-medium text-slate-700">No initiatives match your filters.</p>
                  <button
                    onClick={() => {
                      setSearch('')
                      setCategoryFilter('All')
                      setStatusFilter('All')
                    }}
                    className="mt-3 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <InitiativesTable
                  initiatives={filteredInitiatives}
                  onSelect={(i) => navigate(`/initiatives/${i.id}`)}
                />
              )}
            </div>
          ) : activeTab === 'tasks' ? (
            <TaskManagementPage initiatives={initiatives} />
          ) : activeTab === 'discussions' ? (
            <DiscussionPage initiatives={initiatives} />
          ) : activeTab === 'reports' ? (
            <ReportsPage
              initiatives={initiatives}
              onSelectInitiative={(id) => navigate(`/initiatives/${id}`)}
            />
          ) : activeTab === 'activity' ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <form
                onSubmit={handlePostUpdate}
                className="h-fit space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">Post Community Update</h3>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name *</label>
                  <input
                    required
                    value={updateForm.author_name}
                    onChange={(e) => setUpdateForm((p) => ({ ...p, author_name: e.target.value }))}
                    placeholder="e.g., Alex Rivera"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Initiative</label>
                  <select
                    value={updateForm.initiative_id}
                    onChange={(e) => setUpdateForm((p) => ({ ...p, initiative_id: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    <option value="">General Update</option>
                    {initiatives.map((i) => (
                      <option key={i.id} value={i.id}>{i.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
                  <textarea
                    required
                    rows={4}
                    value={updateForm.message}
                    onChange={(e) => setUpdateForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Share a milestone, volunteer callout, or progress note..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
                >
                  <Send className="h-4 w-4" />
                  Post Update
                </button>
              </form>

              <div className="space-y-4 lg:col-span-2">
                {updates.map((u) => (
                  <div
                    key={u.id}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900">{u.author_name}</span>
                        <span className="mx-2 text-slate-300">•</span>
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                          {u.initiative_title}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(u.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{u.message}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'profile' ? (
            <ProfilePage
              onSignOut={async () => {
                await signOut()
                navigate('/')
              }}
            />
          ) : (
            <div className="max-w-3xl space-y-5">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Connect Supabase & PostgreSQL</h3>
                    <p className="text-xs text-slate-500">
                      Status: {isSupabaseConfigured ? 'Connected' : 'Running in Local Demo Mode'}
                    </p>
                  </div>
                </div>

                <ol className="mt-5 space-y-4 text-sm text-slate-700">
                  <li className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <div>
                      <p className="font-semibold text-slate-900">1. Create a Supabase Project</p>
                      <p className="text-xs text-slate-500">
                        Go to supabase.com, create a new project, and wait for PostgreSQL to provision.
                      </p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <div>
                      <p className="font-semibold text-slate-900">2. Run the SQL Schema</p>
                      <p className="text-xs text-slate-500">
                        Open the SQL Editor in Supabase and run <code>progressa/supabase/schema.sql</code> to create the <code>initiatives</code>, <code>milestones</code>, and <code>activity_updates</code> tables with RLS policies.
                      </p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">3. Add Environment Variables</p>
                      <p className="text-xs text-slate-500">
                        Copy <code>.env.example</code> to <code>.env</code> in the <code>progressa</code> folder and fill in your credentials:
                      </p>
                      <div className="relative mt-2 rounded-xl bg-slate-900 p-3.5 font-mono text-xs text-slate-200">
                        <pre className="overflow-x-auto">{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here`}</pre>
                        <button
                          onClick={copyEnv}
                          className="absolute right-2.5 top-2.5 rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
                          title="Copy"
                        >
                          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
          )}
        </main>
      </div>

      <InitiativeModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingItem(null)
        }}
        onSave={handleSaveInitiative}
        initialData={editingItem}
      />

      <DetailDrawer
        initiative={selectedInitiative}
        onClose={() => setSelectedId(null)}
        onEdit={(item) => {
          setEditingItem(item)
          setSelectedId(null)
          setModalOpen(true)
        }}
        onDelete={handleDeleteInitiative}
        onToggleMilestone={handleToggleMilestone}
        onAddMilestone={handleAddMilestone}
      />
    </div>
  )
}
