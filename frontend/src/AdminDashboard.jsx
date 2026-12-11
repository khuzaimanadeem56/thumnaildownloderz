import { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest } from './lib/api.js'
import { ToastContainer } from './components/ToastContainer.jsx'
import { TrafficAnalyticsChart } from './components/TrafficAnalyticsChart.jsx'
import './App.css'

const EMPTY_CONFIG = {
  announcement: { enabled: false, text: '' },
  seo: { title: '', description: '', keywords: '' },
  adsenseCode: '',
}
const EMPTY_BLOG = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  status: 'draft',
  category: 'YouTube Tips',
}
const TABS = [
  { id: 'Overview', label: 'Overview', subtitle: 'Real-time site traffic, searches, and download performance.' },
  { id: 'Blogs', label: 'Blogs', subtitle: 'Create, publish, and manage creator guides and articles.' },
  { id: 'Site settings', label: 'Site settings', subtitle: 'Configure global announcements, SEO defaults, and AdSense.' },
  { id: 'Security', label: 'Security', subtitle: 'Manage your administrator credentials and account access.' },
]

function AdminIcon({ name, size = 18, className = '' }) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: className || undefined,
    'aria-hidden': true,
  }

  switch (name) {
    case 'play':
      return (
        <svg {...shared}>
          <path d="m8.5 6 10.5 6-10.5 6V6Z" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'overview':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      )
    case 'blogs':
      return (
        <svg {...shared}>
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
          <path d="M8 7h8M8 11h8M8 15h5" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
        </svg>
      )
    case 'security':
      return (
        <svg {...shared}>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    case 'download':
      return (
        <svg {...shared}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="m7 10 5 5 5-5M12 15V3" />
        </svg>
      )
    case 'eye':
      return (
        <svg {...shared}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )
    case 'eye-off':
      return (
        <svg {...shared}>
          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a21.8 21.8 0 0 1 5.06-5.94" />
          <path d="M9.9 4.24A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a21.8 21.8 0 0 1-2.66 3.74" />
          <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
          <line x1="2" y1="2" x2="22" y2="22" />
        </svg>
      )
    case 'search':
      return (
        <svg {...shared}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      )
    case 'bolt':
      return (
        <svg {...shared}>
          <path d="m13 2-3 8h7l-6 12 2-9H6l7-11Z" />
        </svg>
      )
    case 'external':
      return (
        <svg {...shared}>
          <path d="M7 17 17 7M7 7h10v10" />
        </svg>
      )
    case 'logout':
      return (
        <svg {...shared}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      )
    case 'menu':
      return (
        <svg {...shared}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      )
    case 'close':
      return (
        <svg {...shared}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...shared}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'lock':
      return (
        <svg {...shared}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      )
    default:
      return null
  }
}

const TAB_ICON_MAP = {
  Overview: 'overview',
  Blogs: 'blogs',
  'Site settings': 'settings',
  Security: 'security',
}

function AdminDashboard() {
  const [token, setToken] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [stats, setStats] = useState(null)
  const [blogs, setBlogs] = useState([])
  const [config, setConfig] = useState(EMPTY_CONFIG)
  const [tab, setTab] = useState('Overview')
  const [blogForm, setBlogForm] = useState(EMPTY_BLOG)
  const [editingBlog, setEditingBlog] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toasts, setToasts] = useState([])

  const toastCounter = useRef(0)

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback((text, type = 'info', title) => {
    if (type === 'error') {
      setError(text)
    } else {
      setNotice(text)
      setError('')
    }
    if (!text) return
    toastCounter.current += 1
    const id = toastCounter.current
    setToasts((current) => [
      ...current.slice(-2),
      { id, message: text, type, title, duration: type === 'error' ? 5000 : 4000 },
    ])
  }, [])

  // Enforce noindex, nofollow on all /admin routes
  useEffect(() => {
    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.appendChild(robots)
    }
    robots.content = 'noindex, nofollow'
    document.title = token ? 'Admin Dashboard — Thumbly' : 'Admin Portal — Thumbly'
  }, [token])

  const logout = useCallback(
    (showToast = false) => {
      setToken('')
      setAdminEmail('')
      setStats(null)
      setBlogs([])
      setSidebarOpen(false)
      if (showToast) {
        pushToast('You have been signed out of the admin portal.', 'info', 'Signed out')
      }
    },
    [pushToast],
  )

  useEffect(() => {
    if (!token) return undefined
    let active = true

    Promise.all([
      apiRequest('/admin/stats', { token }),
      apiRequest('/admin/blogs', { token }),
      apiRequest('/admin/config', { token }),
    ])
      .then(([statsResult, blogsResult, configResult]) => {
        if (!active) return
        setStats(statsResult.stats)
        setBlogs(blogsResult.blogs)
        setConfig({ ...EMPTY_CONFIG, ...configResult.config })
        setError('')
      })
      .catch((requestError) => {
        if (!active) return
        if (
          requestError.message.includes('session') ||
          requestError.message.includes('authentication')
        ) {
          logout(false)
        }
        pushToast(requestError.message, 'error', 'Dashboard error')
      })

    return () => {
      active = false
    }
  }, [logout, pushToast, token])

  async function signIn(event) {
    event.preventDefault()
    setLoginBusy(true)
    setError('')
    try {
      const result = await apiRequest('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      if (result.email) {
        setAdminEmail(result.email)
      }
      setToken(result.token)
      setPassword('')
      pushToast(`Welcome back, ${result.email}.`, 'success', 'Signed in')
    } catch (requestError) {
      pushToast(requestError.message, 'error', 'Sign in failed')
    } finally {
      setLoginBusy(false)
    }
  }

  function startNewBlog() {
    setEditingBlog('')
    setBlogForm(EMPTY_BLOG)
  }

  function startEditingBlog(blog) {
    setEditingBlog(blog._id)
    setBlogForm({
      title: blog.title,
      slug: blog.slug,
      excerpt: blog.excerpt || '',
      content: blog.content,
      status: blog.status,
      category: blog.category || 'YouTube Tips',
    })
  }

  async function saveBlog(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await apiRequest(
        editingBlog ? `/admin/blogs/${editingBlog}` : '/admin/blogs',
        {
          method: editingBlog ? 'PUT' : 'POST',
          token,
          body: JSON.stringify(blogForm),
        },
      )
      setBlogs((current) =>
        editingBlog
          ? current.map((blog) => (blog._id === result.blog._id ? result.blog : blog))
          : [result.blog, ...current],
      )
      const previousStatus = blogs.find((blog) => blog._id === editingBlog)?.status
      setStats(
        (current) =>
          current && {
            ...current,
            totalBlogs: current.totalBlogs + (editingBlog ? 0 : 1),
            publishedBlogs:
              current.publishedBlogs +
              (result.blog.status === 'published' ? 1 : 0) -
              (previousStatus === 'published' ? 1 : 0),
          },
      )
      setEditingBlog('')
      setBlogForm(EMPTY_BLOG)
      pushToast(
        editingBlog ? 'Blog post updated successfully.' : 'New blog post created.',
        'success',
        editingBlog ? 'Post updated' : 'Post created',
      )
    } catch (requestError) {
      pushToast(requestError.message, 'error', 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  async function toggleBlogStatus(blog) {
    const status = blog.status === 'published' ? 'draft' : 'published'
    try {
      const result = await apiRequest(`/admin/blogs/${blog._id}`, {
        method: 'PUT',
        token,
        body: JSON.stringify({
          title: blog.title,
          slug: blog.slug,
          excerpt: blog.excerpt,
          content: blog.content,
          status,
        }),
      })
      setBlogs((current) =>
        current.map((item) => (item._id === blog._id ? result.blog : item)),
      )
      setStats(
        (current) =>
          current && {
            ...current,
            publishedBlogs: current.publishedBlogs + (status === 'published' ? 1 : -1),
          },
      )
      pushToast(
        `“${blog.title}” moved to ${status}.`,
        'success',
        status === 'published' ? 'Post published' : 'Moved to draft',
      )
    } catch (requestError) {
      pushToast(requestError.message, 'error', 'Status update failed')
    }
  }

  async function deleteBlog(blog) {
    if (!window.confirm(`Delete “${blog.title}”? This cannot be undone.`)) return
    try {
      await apiRequest(`/admin/blogs/${blog._id}`, { method: 'DELETE', token })
      setBlogs((current) => current.filter((item) => item._id !== blog._id))
      setStats(
        (current) =>
          current && {
            ...current,
            totalBlogs: current.totalBlogs - 1,
            publishedBlogs:
              current.publishedBlogs - (blog.status === 'published' ? 1 : 0),
          },
      )
      if (editingBlog === blog._id) startNewBlog()
      pushToast(`Deleted “${blog.title}”.`, 'info', 'Post deleted')
    } catch (requestError) {
      pushToast(requestError.message, 'error', 'Delete failed')
    }
  }

  async function saveConfig(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await apiRequest('/admin/config', {
        method: 'PUT',
        token,
        body: JSON.stringify(config),
      })
      setConfig({ ...EMPTY_CONFIG, ...result.config })
      pushToast('Global site settings and SEO defaults saved.', 'success', 'Settings saved')
    } catch (requestError) {
      pushToast(requestError.message, 'error', 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  async function changePassword(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await apiRequest('/admin/password', {
        method: 'PUT',
        token,
        body: JSON.stringify({
          currentPassword: form.get('currentPassword'),
          newPassword: form.get('newPassword'),
        }),
      })
      logout(false)
      pushToast('Password changed. Sign in with your new password.', 'success', 'Password updated')
    } catch (requestError) {
      pushToast(requestError.message, 'error', 'Password update failed')
    } finally {
      setBusy(false)
    }
  }

  // ============================================================
  // PART 1: ADMIN LOGIN PAGE (CREATOR STUDIO DARK)
  // ============================================================
  if (!token) {
    return (
      <main
        className="admin-shell relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12 text-zinc-100"
        data-last-notice={notice || undefined}
        data-last-error={error || undefined}
      >
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />

        {/* Subtle grid overlay */}
        <div
          className="studio-grid-overlay pointer-events-none absolute inset-x-0 top-0 h-[480px]"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-[430px]">
          <div className="mb-6">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
            >
              ← Back to Thumbly
            </a>
          </div>

          <div className="relative">
            <div
              className="pointer-events-none absolute -inset-1 rounded-[26px] bg-gradient-to-b from-[#FF0033]/25 via-rose-500/10 to-transparent opacity-70 blur-xl"
              aria-hidden="true"
            />

            <form
              onSubmit={signIn}
              className="relative rounded-3xl border border-white/10 bg-[#0d0d11]/90 p-7 shadow-[0_30px_90px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="font-display inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-white">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#FF1E4B] via-[#FF0033] to-[#C40028] text-white shadow-[0_6px_20px_rgba(255,0,51,0.4)]">
                    <AdminIcon name="play" size={17} />
                  </span>
                  <span>
                    thumbly<span className="text-[#FF0033]">.</span>
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF0033]/30 bg-[#FF0033]/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-rose-300">
                  <AdminIcon name="lock" size={11} />
                  Admin Portal
                </span>
              </div>

              <div className="mt-7">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
                  Sign in to Studio Admin
                </h1>
                <p className="mt-1.5 text-sm text-zinc-400">
                  Enter your administrator credentials to manage analytics, blogs, and settings.
                </p>
              </div>

              <div className="mt-7 space-y-5">
                <div>
                  <label className="admin-label" htmlFor="admin-email">
                    Email address
                  </label>
                  <input
                    id="admin-email"
                    className="admin-input"
                    type="email"
                    placeholder="admin@domain.com"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>

                <div>
                  <label className="admin-label" htmlFor="admin-password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      className="admin-input pr-11"
                      type={showLoginPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    >
                      <AdminIcon name={showLoginPassword ? 'eye-off' : 'eye'} size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <button
                className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(255,0,51,0.35)] transition hover:bg-[#e6002e] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
                type="submit"
                disabled={loginBusy}
              >
                {loginBusy ? (
                  <>
                    <span className="studio-spinner" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    )
  }

  // ============================================================
  // PART 2: EXECUTIVE SAAS ADMIN DASHBOARD
  // ============================================================
  const activeTabMeta = TABS.find((item) => item.id === tab) || TABS[0]
  const displayEmail = adminEmail || email || 'Administrator'
  const avatarInitial = (displayEmail.trim()[0] || 'A').toUpperCase()
  const fieldClass = 'admin-input'

  const kpiCards = stats
    ? [
        {
          label: 'Total Downloads',
          value: stats.totalDownloads,
          helper: 'All-time thumbnails saved',
          icon: 'download',
          iconClass: 'border-[#FF0033]/35 bg-[#FF0033]/15 text-rose-400',
          accentText: 'text-rose-300',
        },
        {
          label: 'Total Visits',
          value: stats.totalVisits,
          helper: `${Number(stats.visitsToday).toLocaleString()} visits today`,
          icon: 'eye',
          iconClass: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400',
          accentText: 'text-emerald-300',
        },
        {
          label: 'Published Blogs',
          value: stats.publishedBlogs,
          helper: `${Number(stats.totalBlogs).toLocaleString()} total posts`,
          icon: 'blogs',
          iconClass: 'border-rose-400/35 bg-rose-500/15 text-rose-300',
          accentText: 'text-rose-200',
        },
        {
          label: 'Searches Today',
          value: stats.searchesToday,
          helper: `${Number(stats.totalSearches).toLocaleString()} all-time searches`,
          icon: 'search',
          iconClass: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
          accentText: 'text-amber-300',
        },
        {
          label: 'Downloads Today',
          value: stats.downloadsToday,
          helper: 'Tracked in the last 24h',
          icon: 'bolt',
          iconClass: 'border-[#FF0033]/35 bg-[#FF0033]/15 text-[#FF335C]',
          accentText: 'text-rose-300',
        },
      ]
    : []

  return (
    <div
      className="admin-shell min-h-screen text-zinc-100 lg:flex"
      data-last-notice={notice || undefined}
      data-last-error={error || undefined}
    >
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Executive Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-white/10 bg-[#0b0b0f]/95 backdrop-blur-2xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Admin navigation sidebar"
      >
        <div className="flex h-[70px] items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#FF1E4B] via-[#FF0033] to-[#C40028] text-white shadow-[0_4px_16px_rgba(255,0,51,0.4)]">
              <AdminIcon name="play" size={15} />
            </span>
            <div>
              <div className="font-display text-base font-extrabold leading-none tracking-tight text-white">
                thumbly<span className="text-[#FF0033]">.</span>
              </div>
              <div className="mt-1 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
                Admin Studio
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <AdminIcon name="close" size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Dashboard sections">
          <p className="px-3 pb-1.5 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
            Workspace
          </p>
          {TABS.map((item) => {
            const isActive = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id)
                  setSidebarOpen(false)
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'border border-[#FF0033]/35 bg-[#FF0033]/15 text-white shadow-[0_4px_18px_rgba(255,0,51,0.14)]'
                    : 'border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <AdminIcon
                    name={TAB_ICON_MAP[item.id]}
                    size={17}
                    className={isActive ? 'text-[#FF335C]' : 'text-zinc-500'}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'Blogs' && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      isActive
                        ? 'bg-[#FF0033]/25 text-rose-200'
                        : 'bg-white/[0.06] text-zinc-400'
                    }`}
                  >
                    {blogs.length}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
          >
            <span>View Live Site</span>
            <AdminIcon name="external" size={14} className="text-rose-400" />
          </a>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sleek Top Header with Admin Profile Pill */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090B]/80 backdrop-blur-xl">
          <div className="flex min-h-[70px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-white/25 lg:hidden"
              >
                <AdminIcon name="menu" size={18} />
              </button>
              <div>
                <h1 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  {activeTabMeta.label}
                </h1>
                <p className="hidden text-xs text-zinc-400 sm:block">{activeTabMeta.subtitle}</p>
              </div>
            </div>

            {/* Sleek Admin Profile Pill + Sign Out */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pr-3.5 pl-1.5">
                <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#FF1E4B] to-[#B80024] font-display text-xs font-bold text-white shadow-sm shadow-[#FF0033]/30">
                  {avatarInitial}
                  <span
                    className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#09090B] bg-emerald-400"
                    aria-hidden="true"
                  />
                </span>
                <span className="max-w-[160px] truncate text-xs font-medium text-zinc-200 sm:max-w-[220px]">
                  {displayEmail}
                </span>
              </div>

              <button
                type="button"
                onClick={() => logout(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-xs font-semibold text-zinc-300 transition hover:border-[#FF0033]/40 hover:bg-[#FF0033]/10 hover:text-rose-200"
              >
                <AdminIcon name="logout" size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Tab Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
          {/* ========================================
              TAB 1: OVERVIEW (KPIS + CHARTS + TABLE)
             ======================================== */}
          {tab === 'Overview' && (
            <section className="space-y-6">
              {!stats ? (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {Array.from({ length: 5 }, (_, index) => (
                      <div key={index} className="admin-panel p-5">
                        <div className="skeleton-shimmer h-8 w-8 rounded-xl" />
                        <div className="skeleton-shimmer mt-4 h-3.5 w-24 rounded" />
                        <div className="skeleton-shimmer mt-3 h-8 w-20 rounded" />
                        <div className="skeleton-shimmer mt-3 h-3 w-32 rounded" />
                      </div>
                    ))}
                  </div>
                  <div className="admin-panel p-6">
                    <div className="skeleton-shimmer h-64 w-full rounded-xl" />
                  </div>
                </div>
              ) : (
                <>
                  {/* 5 Executive KPI Stat Cards */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {kpiCards.map((card) => (
                      <article
                        key={card.label}
                        className="admin-panel group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#FF0033]/35"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-zinc-400">{card.label}</span>
                          <span
                            className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${card.iconClass}`}
                          >
                            <AdminIcon name={card.icon} size={17} />
                          </span>
                        </div>
                        <p className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white tabular-nums">
                          {Number(card.value).toLocaleString()}
                        </p>
                        <p className={`mt-2 text-xs font-medium ${card.accentText}`}>
                          {card.helper}
                        </p>
                      </article>
                    ))}
                  </div>

                  {/* Interactive Recharts Area / Bar Analytics Graph */}
                  <TrafficAnalyticsChart daily={stats.daily} />

                  {/* Modernized Daily Traffic Table */}
                  <div className="admin-panel overflow-hidden">
                    <div className="border-b border-white/10 px-5 py-4 sm:px-6">
                      <h2 className="font-display text-base font-bold text-white">Daily traffic</h2>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Detailed daily breakdown of visits, thumbnail searches, and downloads.
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                            <th className="px-5 py-3.5 sm:px-6">Date</th>
                            <th className="px-5 py-3.5">Visits</th>
                            <th className="px-5 py-3.5">Searches</th>
                            <th className="px-5 py-3.5 sm:px-6">Downloads</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {stats.daily.map((day) => (
                            <tr
                              key={day.date}
                              className="transition-colors hover:bg-white/[0.03]"
                            >
                              <td className="px-5 py-3.5 font-mono text-xs font-medium text-zinc-200 sm:px-6">
                                {day.date}
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                                  {day.visits.toLocaleString()}
                                </span>
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-300 tabular-nums">
                                  {day.searches.toLocaleString()}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 sm:px-6">
                                <span className="inline-flex items-center rounded-full border border-[#FF0033]/30 bg-[#FF0033]/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-300 tabular-nums">
                                  {day.downloads.toLocaleString()}
                                </span>
                              </td>
                            </tr>
                          ))}
                          {stats.daily.length === 0 && (
                            <tr>
                              <td
                                colSpan="4"
                                className="px-6 py-10 text-center text-sm text-zinc-500"
                              >
                                No traffic recorded yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ========================================
              TAB 2: BLOGS MANAGER & EDITOR
             ======================================== */}
          {tab === 'Blogs' && (
            <section className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
              <div className="admin-panel min-w-0 self-start overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
                  <div>
                    <h2 className="font-display text-base font-bold text-white">Blog manager</h2>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Create, publish, and organize creator articles.
                    </p>
                  </div>
                  <button
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FF0033] px-3.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e]"
                    type="button"
                    onClick={startNewBlog}
                  >
                    <AdminIcon name="plus" size={14} />
                    <span>New blog</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/[0.02] text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
                        <th className="px-5 py-3">Title</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Updated</th>
                        <th className="px-5 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {blogs.map((blog) => (
                        <tr
                          key={blog._id}
                          className={`transition-colors hover:bg-white/[0.03] ${
                            editingBlog === blog._id ? 'bg-[#FF0033]/[0.06]' : ''
                          }`}
                        >
                          <td className="min-w-44 px-5 py-3.5">
                            <p className="font-medium text-zinc-100">{blog.title}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] text-zinc-500">
                                /{blog.slug}
                              </span>
                              {blog.category && (
                                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                                  {blog.category}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                blog.status === 'published'
                                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                                  : 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {blog.status}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-zinc-400">
                            {new Date(blog.updatedAt).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                className="inline-flex h-8 items-center rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
                                type="button"
                                onClick={() => startEditingBlog(blog)}
                              >
                                Edit
                              </button>
                              <button
                                className="inline-flex h-8 items-center rounded-lg border border-white/10 bg-white/[0.04] px-2.5 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
                                type="button"
                                onClick={() => toggleBlogStatus(blog)}
                              >
                                {blog.status === 'published' ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                className="inline-flex h-8 items-center rounded-lg border border-[#FF0033]/25 bg-[#FF0033]/10 px-2.5 text-xs font-medium text-rose-300 transition hover:border-[#FF0033]/50 hover:bg-[#FF0033]/20 hover:text-rose-200"
                                type="button"
                                onClick={() => deleteBlog(blog)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {blogs.length === 0 && (
                        <tr>
                          <td
                            colSpan="4"
                            className="px-6 py-10 text-center text-sm text-zinc-500"
                          >
                            No blogs yet. Create a post on the right to get started.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <form onSubmit={saveBlog} className="admin-panel self-start p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      {editingBlog ? 'Edit blog post' : 'Create a blog post'}
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Supports Markdown headings (##, ###), bold, inline code, and lists.
                    </p>
                  </div>
                  {editingBlog && (
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      Editing
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="admin-label" htmlFor="blog-title">
                      Title
                    </label>
                    <input
                      id="blog-title"
                      className={fieldClass}
                      required
                      maxLength="180"
                      placeholder="e.g. How to Design High-CTR YouTube Thumbnails"
                      value={blogForm.title}
                      onChange={(event) =>
                        setBlogForm({ ...blogForm, title: event.target.value })
                      }
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="admin-label" htmlFor="blog-slug">
                        Slug
                      </label>
                      <input
                        id="blog-slug"
                        className={fieldClass}
                        maxLength="200"
                        placeholder="Auto-generated if blank"
                        value={blogForm.slug}
                        onChange={(event) =>
                          setBlogForm({ ...blogForm, slug: event.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="admin-label" htmlFor="blog-category">
                        Category
                      </label>
                      <input
                        id="blog-category"
                        className={fieldClass}
                        maxLength="60"
                        placeholder="e.g. YouTube Tips, Growth"
                        value={blogForm.category}
                        onChange={(event) =>
                          setBlogForm({ ...blogForm, category: event.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className="admin-label" htmlFor="blog-excerpt">
                      Excerpt
                    </label>
                    <textarea
                      id="blog-excerpt"
                      className={fieldClass}
                      rows="2"
                      maxLength="500"
                      placeholder="Short summary displayed on blog cards..."
                      value={blogForm.excerpt}
                      onChange={(event) =>
                        setBlogForm({ ...blogForm, excerpt: event.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="admin-label" htmlFor="blog-content">
                      Content
                    </label>
                    <textarea
                      id="blog-content"
                      className={fieldClass}
                      rows="8"
                      required
                      maxLength="100000"
                      placeholder="Write your article content..."
                      value={blogForm.content}
                      onChange={(event) =>
                        setBlogForm({ ...blogForm, content: event.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="admin-label" htmlFor="blog-status">
                      Publish status
                    </label>
                    <select
                      id="blog-status"
                      className={fieldClass}
                      value={blogForm.status}
                      onChange={(event) =>
                        setBlogForm({ ...blogForm, status: event.target.value })
                      }
                    >
                      <option value="draft" className="bg-zinc-900 text-zinc-100">
                        Draft
                      </option>
                      <option value="published" className="bg-zinc-900 text-zinc-100">
                        Published
                      </option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                  <button
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e] disabled:cursor-wait disabled:opacity-65"
                    type="submit"
                    disabled={busy}
                  >
                    {busy ? 'Saving…' : editingBlog ? 'Save changes' : 'Create post'}
                  </button>
                  {editingBlog && (
                    <button
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                      type="button"
                      onClick={startNewBlog}
                    >
                      Cancel edit
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}

          {/* ========================================
              TAB 3: SITE SETTINGS
             ======================================== */}
          {tab === 'Site settings' && (
            <form onSubmit={saveConfig} className="admin-panel max-w-4xl space-y-6 p-6 sm:p-7">
              <div className="border-b border-white/10 pb-4">
                <h2 className="font-display text-lg font-bold text-white">Global site settings</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Manage the public announcement banner, SEO metadata overrides, and AdSense snippet.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div>
                    <span className="block text-sm font-semibold text-white">
                      Show announcement banner
                    </span>
                    <span className="block text-xs text-zinc-400">
                      Display a top bar notice across the public website.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.announcement.enabled}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        announcement: {
                          ...config.announcement,
                          enabled: event.target.checked,
                        },
                      })
                    }
                    className="h-5 w-5 cursor-pointer rounded border-white/20 bg-zinc-900 accent-[#FF0033]"
                  />
                </label>

                <div className="mt-4">
                  <label className="admin-label" htmlFor="announcement-text">
                    Announcement text
                  </label>
                  <input
                    id="announcement-text"
                    className={fieldClass}
                    maxLength="300"
                    placeholder="e.g. New: Export all thumbnail qualities in a single ZIP archive."
                    value={config.announcement.text}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        announcement: {
                          ...config.announcement,
                          text: event.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="admin-label" htmlFor="seo-title">
                    Global SEO title
                  </label>
                  <input
                    id="seo-title"
                    className={fieldClass}
                    maxLength="120"
                    placeholder="Thumbly — Free YouTube Thumbnail Downloader (HD + 4K Upscale)"
                    value={config.seo.title}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        seo: { ...config.seo, title: event.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="admin-label" htmlFor="seo-keywords">
                    SEO keywords
                  </label>
                  <input
                    id="seo-keywords"
                    className={fieldClass}
                    maxLength="500"
                    placeholder="youtube thumbnail downloader, maxresdefault, shorts thumbnail"
                    value={config.seo.keywords}
                    onChange={(event) =>
                      setConfig({
                        ...config,
                        seo: { ...config.seo, keywords: event.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="admin-label" htmlFor="seo-description">
                  SEO description
                </label>
                <textarea
                  id="seo-description"
                  className={fieldClass}
                  rows="3"
                  maxLength="320"
                  placeholder="Concise search-result summary for the homepage..."
                  value={config.seo.description}
                  onChange={(event) =>
                    setConfig({
                      ...config,
                      seo: { ...config.seo, description: event.target.value },
                    })
                  }
                />
              </div>

              <div>
                <label className="admin-label" htmlFor="adsense-code">
                  AdSense code
                </label>
                <textarea
                  id="adsense-code"
                  className={`${fieldClass} font-mono text-xs`}
                  rows="5"
                  maxLength="10000"
                  placeholder="Paste your AdSense snippet..."
                  value={config.adsenseCode}
                  onChange={(event) =>
                    setConfig({ ...config, adsenseCode: event.target.value })
                  }
                />
                <p className="mt-2 text-xs text-zinc-500">
                  Stored for your site integration. It is not executed automatically inside the admin dashboard.
                </p>
              </div>

              <div className="border-t border-white/10 pt-5">
                <button
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e] disabled:cursor-wait disabled:opacity-65"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? 'Saving…' : 'Save site settings'}
                </button>
              </div>
            </form>
          )}

          {/* ========================================
              TAB 4: SECURITY
             ======================================== */}
          {tab === 'Security' && (
            <form onSubmit={changePassword} className="admin-panel max-w-xl space-y-5 p-6 sm:p-7">
              <div className="border-b border-white/10 pb-4">
                <h2 className="font-display text-lg font-bold text-white">Change admin password</h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Use a unique password with at least 12 characters. You will be signed out
                  automatically after updating it.
                </p>
              </div>

              <div>
                <label className="admin-label" htmlFor="current-password">
                  Current password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    name="currentPassword"
                    className={`${fieldClass} pr-11`}
                    type={showCurrentPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                    className="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <AdminIcon name={showCurrentPassword ? 'eye-off' : 'eye'} size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="admin-label" htmlFor="new-password">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    name="newPassword"
                    className={`${fieldClass} pr-11`}
                    type={showNewPassword ? 'text' : 'password'}
                    minLength="12"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                    className="absolute top-1/2 right-2.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <AdminIcon name={showNewPassword ? 'eye-off' : 'eye'} size={16} />
                  </button>
                </div>
                <p className="mt-2 text-xs text-zinc-500">Minimum 12 characters required.</p>
              </div>

              <div className="border-t border-white/10 pt-4">
                <button
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FF0033] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,0,51,0.3)] transition hover:bg-[#e6002e] disabled:cursor-wait disabled:opacity-65"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
