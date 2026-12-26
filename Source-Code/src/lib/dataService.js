import { supabase, isSupabaseConfigured } from './supabase'
import { SEED_INITIATIVES, SEED_UPDATES } from './seedData'

const INIT_STORAGE_KEY = 'progressa_initiatives_v1'
const UPD_STORAGE_KEY = 'progressa_updates_v1'

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function saveLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // ignore quota errors
  }
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export async function fetchInitiatives() {
  if (!isSupabaseConfigured) {
    const data = loadLocal(INIT_STORAGE_KEY, null)
    if (!data) {
      saveLocal(INIT_STORAGE_KEY, SEED_INITIATIVES)
      return SEED_INITIATIVES
    }
    return data
  }

  const { data: initiatives, error } = await supabase
    .from('initiatives')
    .select('*, milestones(*)')
    .order('created_at', { ascending: false })

  if (error) throw error
  return initiatives || []
}

export async function createInitiative(payload) {
  const newRecord = {
    title: payload.title,
    description: payload.description || '',
    category: payload.category,
    status: payload.status || 'Planned',
    priority: payload.priority || 'Medium',
    lead_name: payload.lead_name,
    location: payload.location || '',
    start_date: payload.start_date || null,
    target_date: payload.target_date || null,
    progress: Number(payload.progress) || 0,
    budget_allocated: Number(payload.budget_allocated) || 0,
    budget_spent: Number(payload.budget_spent) || 0,
    volunteers_count: Number(payload.volunteers_count) || 0,
  }

  if (!isSupabaseConfigured) {
    const list = loadLocal(INIT_STORAGE_KEY, SEED_INITIATIVES)
    const created = { ...newRecord, id: uid('init'), milestones: [] }
    const next = [created, ...list]
    saveLocal(INIT_STORAGE_KEY, next)
    return created
  }

  const { data, error } = await supabase
    .from('initiatives')
    .insert(newRecord)
    .select('*, milestones(*)')
    .single()

  if (error) throw error
  return data
}

export async function updateInitiative(id, updates) {
  if (!isSupabaseConfigured) {
    const list = loadLocal(INIT_STORAGE_KEY, SEED_INITIATIVES)
    const next = list.map((item) => (item.id === id ? { ...item, ...updates } : item))
    saveLocal(INIT_STORAGE_KEY, next)
    return next.find((item) => item.id === id)
  }

  const { data, error } = await supabase
    .from('initiatives')
    .update(updates)
    .eq('id', id)
    .select('*, milestones(*)')
    .single()

  if (error) throw error
  return data
}

export async function deleteInitiative(id) {
  if (!isSupabaseConfigured) {
    const list = loadLocal(INIT_STORAGE_KEY, SEED_INITIATIVES)
    saveLocal(
      INIT_STORAGE_KEY,
      list.filter((item) => item.id !== id)
    )
    return
  }

  const { error } = await supabase.from('initiatives').delete().eq('id', id)
  if (error) throw error
}

export async function addMilestone(initiativeId, title, dueDate) {
  if (!isSupabaseConfigured) {
    const list = loadLocal(INIT_STORAGE_KEY, SEED_INITIATIVES)
    const milestone = {
      id: uid('m'),
      title,
      due_date: dueDate || null,
      completed: false,
    }
    const next = list.map((item) => {
      if (item.id !== initiativeId) return item
      const milestones = [...(item.milestones || []), milestone]
      const done = milestones.filter((m) => m.completed).length
      const progress = Math.round((done / milestones.length) * 100)
      return { ...item, milestones, progress }
    })
    saveLocal(INIT_STORAGE_KEY, next)
    return next.find((item) => item.id === initiativeId)
  }

  const { error } = await supabase.from('milestones').insert({
    initiative_id: initiativeId,
    title,
    due_date: dueDate || null,
    completed: false,
  })
  if (error) throw error

  const { data: updated, error: fetchErr } = await supabase
    .from('initiatives')
    .select('*, milestones(*)')
    .eq('id', initiativeId)
    .single()
  if (fetchErr) throw fetchErr
  return updated
}

export async function toggleMilestone(initiativeId, milestoneId, completed) {
  if (!isSupabaseConfigured) {
    const list = loadLocal(INIT_STORAGE_KEY, SEED_INITIATIVES)
    const next = list.map((item) => {
      if (item.id !== initiativeId) return item
      const milestones = (item.milestones || []).map((m) =>
        m.id === milestoneId ? { ...m, completed } : m
      )
      const done = milestones.filter((m) => m.completed).length
      const progress = milestones.length ? Math.round((done / milestones.length) * 100) : item.progress
      const status = progress === 100 ? 'Completed' : item.status === 'Completed' ? 'Active' : item.status
      return { ...item, milestones, progress, status }
    })
    saveLocal(INIT_STORAGE_KEY, next)
    return next.find((item) => item.id === initiativeId)
  }

  const { error } = await supabase
    .from('milestones')
    .update({ completed })
    .eq('id', milestoneId)
  if (error) throw error

  const { data: initData, error: fetchErr } = await supabase
    .from('initiatives')
    .select('*, milestones(*)')
    .eq('id', initiativeId)
    .single()
  if (fetchErr) throw fetchErr

  const milestones = initData.milestones || []
  if (milestones.length > 0) {
    const done = milestones.filter((m) => m.completed).length
    const progress = Math.round((done / milestones.length) * 100)
    await supabase.from('initiatives').update({ progress }).eq('id', initiativeId)
    initData.progress = progress
  }
  return initData
}

export async function fetchUpdates() {
  if (!isSupabaseConfigured) {
    const data = loadLocal(UPD_STORAGE_KEY, null)
    if (!data) {
      saveLocal(UPD_STORAGE_KEY, SEED_UPDATES)
      return SEED_UPDATES
    }
    return data
  }

  const { data, error } = await supabase
    .from('progress_updates')
    .select('*, initiatives(title)')
    .order('created_at', { ascending: false })
    .limit(30)

  if (error) throw error
  return (data || []).map((u) => ({
    ...u,
    initiative_title: u.initiatives?.title || 'General',
  }))
}

export async function createUpdate(payload) {
  if (!isSupabaseConfigured) {
    const list = loadLocal(UPD_STORAGE_KEY, SEED_UPDATES)
    const created = {
      id: uid('upd'),
      initiative_id: payload.initiative_id || null,
      initiative_title: payload.initiative_title || 'General',
      author_name: payload.author_name,
      message: payload.message,
      created_at: new Date().toISOString(),
    }
    const next = [created, ...list]
    saveLocal(UPD_STORAGE_KEY, next)
    return created
  }

  const { data, error } = await supabase
    .from('progress_updates')
    .insert({
      initiative_id: payload.initiative_id || null,
      author_name: payload.author_name,
      percentage: payload.percentage ?? null,
      status_indicator: payload.status_indicator ?? null,
      update_date: payload.update_date ?? new Date().toISOString().slice(0, 10),
      message: payload.message,
    })
    .select('*, initiatives(title)')
    .single()

  if (error) throw error
  return {
    ...data,
    initiative_title: data.initiatives?.title || 'General',
  }
}

// Tasks module (Supabase + localStorage fallback)
export async function fetchTasks() {
  if (!isSupabaseConfigured) return loadLocal('progressa_tasks_v1', [])
  const { data, error } = await supabase
    .from('tasks')
    .select('*, initiatives(title)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

// Comments / Discussions module (Supabase + localStorage fallback)
export async function fetchComments() {
  if (!isSupabaseConfigured) return loadLocal('progressa_discussions_v1', [])
  const { data, error } = await supabase
    .from('comments')
    .select('*, initiatives(title)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

// Notifications module (Supabase + localStorage fallback)
export async function fetchNotifications(userId) {
  if (!isSupabaseConfigured) return []
  let query = supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)
  if (userId) query = query.or(`user_id.eq.${userId},user_id.is.null`)
  const { data, error } = await query
  if (error) throw error
  return data || []
}

export async function markNotificationRead(id) {
  if (!isSupabaseConfigured) return
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id)
  if (error) throw error
}
