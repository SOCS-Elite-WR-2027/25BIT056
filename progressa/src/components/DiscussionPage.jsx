import { useMemo, useState } from 'react'
import {
  MessageSquare,
  Lightbulb,
  Megaphone,
  ThumbsUp,
  Send,
  CornerDownRight,
} from 'lucide-react'
import { useAuth } from '../lib/authContext'

const STORAGE_KEY = 'progressa_discussions_v1'

const TYPE_META = {
  Comment: { badge: 'bg-brand-50 text-brand-700', icon: MessageSquare },
  Suggestion: { badge: 'bg-amber-50 text-amber-700', icon: Lightbulb },
  Update: { badge: 'bg-emerald-50 text-emerald-700', icon: Megaphone },
}

function loadPosts(initiatives) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // ignore errors
  }
  return [
    {
      id: 'd-1',
      author: 'Maya Lin',
      type: 'Update',
      initiativeTitle: initiatives[0]?.title || 'Urban Canopy Tree Planting',
      message: 'We have extra mulch and watering cans ready for Saturday volunteers at Riverwalk.',
      createdAt: '2026-12-25T10:30:00Z',
      likes: 7,
      liked: false,
      replies: [
        {
          id: 'r-1',
          author: 'Hannah Okafor',
          message: 'Awesome! I will bring 4 extra volunteers from Maple Street.',
          createdAt: '2026-12-25T11:15:00Z',
        },
      ],
    },
    {
      id: 'd-2',
      author: 'Devon Brooks',
      type: 'Suggestion',
      initiativeTitle: initiatives[1]?.title || 'After-School Coding Mentorship',
      message: 'Could we add a weekend demo day so parents can see student web projects?',
      createdAt: '2026-12-24T15:00:00Z',
      likes: 11,
      liked: false,
      replies: [],
    },
    {
      id: 'd-3',
      author: 'Carlos Mendez',
      type: 'Comment',
      initiativeTitle: 'General Discussion',
      message: 'Love how clear the new district and city filters make it to find nearby projects!',
      createdAt: '2026-12-23T09:20:00Z',
      likes: 5,
      liked: false,
      replies: [],
    },
  ]
}

export default function DiscussionPage({ initiatives }) {
  const { user } = useAuth()
  const defaultAuthor = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Alex Rivera'

  const [posts, setPosts] = useState(() => loadPosts(initiatives))
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState({
    author: defaultAuthor,
    type: 'Comment',
    initiativeTitle: 'General Discussion',
    message: '',
  })
  const [replyDrafts, setReplyDrafts] = useState({})

  const savePosts = (next) => {
    setPosts(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore errors
    }
  }

  const filtered = useMemo(
    () => (filter === 'All' ? posts : posts.filter((p) => p.type === filter)),
    [posts, filter]
  )

  function handlePost(e) {
    e.preventDefault()
    if (!form.author.trim() || !form.message.trim()) return
    const newPost = {
      id: `d-${Date.now()}`,
      author: form.author.trim(),
      type: form.type,
      initiativeTitle: form.initiativeTitle,
      message: form.message.trim(),
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      replies: [],
    }
    savePosts([newPost, ...posts])
    setForm((p) => ({ ...p, message: '' }))
  }

  function handleLike(id) {
    savePosts(
      posts.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    )
  }

  function handleReply(postId, e) {
    e.preventDefault()
    const text = (replyDrafts[postId] || '').trim()
    if (!text) return
    savePosts(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...(p.replies || []),
                {
                  id: `r-${Date.now()}`,
                  author: defaultAuthor,
                  message: text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : p
      )
    )
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }))
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* New Post Form */}
      <form
        onSubmit={handlePost}
        className="h-fit space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
      >
        <div>
          <h3 className="text-base font-bold text-slate-900">Start a Discussion</h3>
          <p className="text-xs text-slate-500">
            Share comments, suggestions, or field updates with the community.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name *</label>
          <input
            required
            value={form.author}
            onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="Comment">Comment</option>
              <option value="Suggestion">Suggestion</option>
              <option value="Update">Update</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Initiative</label>
            <select
              value={form.initiativeTitle}
              onChange={(e) => setForm((p) => ({ ...p, initiativeTitle: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
            >
              <option value="General Discussion">General</option>
              {initiatives.map((i) => (
                <option key={i.id} value={i.title}>{i.title}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
          <textarea
            required
            rows={4}
            value={form.message}
            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            placeholder="Share your thoughts, suggestion, or initiative update..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Send className="h-4 w-4" />
          Post to Discussion
        </button>
      </form>

      {/* Discussion Feed */}
      <div className="space-y-4 lg:col-span-2">
        <div className="flex flex-wrap gap-2">
          {['All', 'Comment', 'Suggestion', 'Update'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {filtered.map((post) => {
          const meta = TYPE_META[post.type] || TYPE_META.Comment
          const Icon = meta.icon
          return (
            <div
              key={post.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{post.author}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                  >
                    <Icon className="h-3 w-3" />
                    {post.type}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {post.initiativeTitle}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">{post.message}</p>

              <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    post.liked
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {post.likes}
                </button>
                <span className="text-xs text-slate-400">
                  {post.replies?.length || 0} {post.replies?.length === 1 ? 'reply' : 'replies'}
                </span>
              </div>

              {/* Replies */}
              {post.replies?.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-slate-100 pl-4">
                  {post.replies.map((r) => (
                    <div key={r.id} className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800">{r.author}</span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{r.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Reply */}
              <form
                onSubmit={(e) => handleReply(post.id, e)}
                className="mt-3 flex items-center gap-2"
              >
                <CornerDownRight className="h-4 w-4 shrink-0 text-slate-300" />
                <input
                  value={replyDrafts[post.id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Write a reply..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Reply
                </button>
              </form>
            </div>
          )
        })}
      </div>
    </div>
  )
}
