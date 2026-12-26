import { useEffect, useState } from 'react'
import {
  User,
  Mail,
  Users,
  MapPin,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../lib/authContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { ROLE_META, ROLES } from '../lib/roles'

const PROFILE_STORAGE_KEY = 'progressa_profile_v1'

export default function ProfilePage({ onSignOut }) {
  const { user, role, switchDemoRole } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    community_name: '',
    location: '',
    bio: '',
  })
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      if (isSupabaseConfigured && user?.id) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        if (data) {
          setForm({
            full_name: data.full_name || '',
            community_name: data.community_name || '',
            location: data.location || '',
            bio: data.bio || '',
          })
          return
        }
      }
      try {
        const local = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null')
        setForm({
          full_name: local?.full_name || user?.user_metadata?.full_name || 'Alex Rivera',
          community_name:
            local?.community_name || user?.user_metadata?.community_name || 'Green Valley Coalition',
          location: local?.location || user?.user_metadata?.location || 'Eastside District',
          bio:
            local?.bio ||
            'Community organizer focused on sustainable neighborhoods, youth mentorship, and local volunteering.',
        })
      } catch {
        // ignore storage errors
      }
    }
    loadProfile()
  }, [user])

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setSavedMsg('')
    setError('')
    try {
      if (isSupabaseConfigured && user?.id) {
        const { error: err } = await supabase.from('profiles').upsert({
          id: user.id,
          full_name: form.full_name,
          community_name: form.community_name,
          location: form.location,
          role,
        })
        if (err) throw err
      } else {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(form))
      }
      setSavedMsg('Profile updated successfully.')
      setTimeout(() => setSavedMsg(''), 4000)
    } catch (err) {
      setError(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const meta = ROLE_META[role] || ROLE_META.member
  const initials = (form.full_name || user?.email || 'P')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header Card */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-500 text-xl font-bold text-white shadow-sm">
            {initials}
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{form.full_name || 'Your Profile'}</h3>
            <p className="text-sm text-slate-500">{user?.email || 'demo@progressa.org'}</p>
            <span
              className={`mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.badge}`}
            >
              {meta.label}
            </span>
          </div>
        </div>
        {onSignOut && (
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        )}
      </div>

      {/* Personal Information Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
      >
        <div>
          <h4 className="text-base font-bold text-slate-900">Personal Information</h4>
          <p className="mt-0.5 text-xs text-slate-500">
            Update your public organizer profile and community details.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {savedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                value={form.full_name}
                onChange={(e) => update('full_name', e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                disabled
                value={user?.email || 'demo@progressa.org'}
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Community Name</label>
            <div className="relative">
              <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={form.community_name}
                onChange={(e) => update('community_name', e.target.value)}
                placeholder="e.g., Green Valley Coalition"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Location</label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
                placeholder="Neighborhood or city"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
            placeholder="Share a short intro about your community work..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Account Role & Permissions Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-brand-600" />
          <h4 className="text-base font-bold text-slate-900">Account Role &amp; Permissions</h4>
        </div>
        <p className="mt-1 text-xs text-slate-500">{meta.description}</p>

        {!isSupabaseConfigured && (
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Preview Role (Demo Mode)
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.values(ROLES).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => switchDemoRole(r)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    role === r
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {ROLE_META[r].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
