import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowsClockwise,
  Chats,
  ChatCircleText,
  Circle,
  GlobeHemisphereWest,
  Hash,
  Lock,
  MagnifyingGlass,
  Paperclip,
  PaperPlaneTilt,
  Plus,
  Smiley,
  Users,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  AUTO_REPLIES,
  CONVERSATIONS,
  DEMO_FILES,
  MEMBER_MAP,
  MEMBERS,
  MESSAGES,
  REACTION_EMOJIS,
  YOU_ID,
  type Conversation,
  type Message,
  type Status,
} from './data/messaging'

const LANG_KEY = 'messaging-dashboard-lang'
const CONVS_KEY = 'messaging-dashboard-conversations'
const MSGS_KEY = 'messaging-dashboard-messages'
const ACTIVE_KEY = 'messaging-dashboard-active'

function loadConvs(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVS_KEY)
    if (!raw) return CONVERSATIONS
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return CONVERSATIONS
    const valid = parsed.filter(
      (c): c is Conversation =>
        !!c && typeof c === 'object' &&
        typeof (c as Conversation).id === 'string' &&
        typeof (c as Conversation).name === 'string' &&
        typeof (c as Conversation).unread === 'number',
    )
    return valid.length > 0 ? valid : CONVERSATIONS
  } catch {
    return CONVERSATIONS
  }
}

function loadMsgs(): Message[] {
  try {
    const raw = localStorage.getItem(MSGS_KEY)
    if (!raw) return MESSAGES
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return MESSAGES
    const valid = parsed.filter(
      (m): m is Message =>
        !!m && typeof m === 'object' &&
        typeof (m as Message).id === 'string' &&
        typeof (m as Message).convId === 'string' &&
        typeof (m as Message).text === 'string' &&
        Array.isArray((m as Message).reactions),
    )
    return valid.length > 0 ? valid : MESSAGES
  } catch {
    return MESSAGES
  }
}

function loadActive(): string {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY)
    if (raw && CONVERSATIONS.some((c) => c.id === raw)) return raw
  } catch {
    // ignore
  }
  return 'c-general'
}

const STATUS_DOT: Record<Status, string> = {
  online: 'bg-emerald-500',
  away: 'bg-amber-500',
  offline: 'bg-slate-300',
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (q.length < 2) return <>{text}</>
  const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'ig'))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="rounded bg-amber-200 px-0.5 text-slate-900">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [convs, setConvs] = useState<Conversation[]>(loadConvs)
  const [messages, setMessages] = useState<Message[]>(loadMsgs)
  const [activeId, setActiveId] = useState<string>(loadActive)
  const [draft, setDraft] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formPrivate, setFormPrivate] = useState(false)
  const [formError, setFormError] = useState('')
  const [formNotice, setFormNotice] = useState('')
  const [pickerFor, setPickerFor] = useState<string | null>(null)
  const [typingConv, setTypingConv] = useState<string | null>(null)
  const typingTimer = useRef<number | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CONVS_KEY, JSON.stringify(convs))
    } catch {
      // storage unavailable
    }
  }, [convs])

  useEffect(() => {
    try {
      localStorage.setItem(MSGS_KEY, JSON.stringify(messages))
    } catch {
      // storage unavailable
    }
  }, [messages])

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_KEY, activeId)
    } catch {
      // storage unavailable
    }
  }, [activeId])

  useEffect(() => () => {
    if (typingTimer.current !== null) window.clearTimeout(typingTimer.current)
  }, [])

  const nf = useMemo(
    () => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US'),
    [lang],
  )

  // ---- Live-computed figures ----
  const totalUnread = useMemo(() => convs.reduce((s, c) => s + c.unread, 0), [convs])
  const totalMessages = messages.length
  const onlineCount = useMemo(() => MEMBERS.filter((m) => m.status === 'online').length, [])
  const channelCount = useMemo(() => convs.filter((c) => c.kind === 'channel').length, [convs])
  const dmCount = useMemo(() => convs.filter((c) => c.kind === 'dm').length, [convs])

  const activeConv = convs.find((c) => c.id === activeId) ?? convs[0]
  const activeMessages = useMemo(
    () => messages.filter((m) => m.convId === activeConv.id),
    [messages, activeConv.id],
  )
  const activeMembers = useMemo(() => {
    if (activeConv.kind === 'dm') {
      const other = MEMBERS.find((m) => m.id === activeConv.dmMemberId)
      return other ? [MEMBER_MAP[YOU_ID], other] : [MEMBER_MAP[YOU_ID]]
    }
    return MEMBERS
  }, [activeConv])

  const convById = useMemo(() => new Map(convs.map((c) => [c.id, c])), [convs])

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (q.length < 2) return []
    return messages
      .filter((m) => m.text.toLowerCase().includes(q))
      .slice(0, 10)
  }, [messages, search])

  const lastMessageOf = (convId: string): Message | undefined => {
    const list = messages.filter((m) => m.convId === convId)
    return list[list.length - 1]
  }

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [activeMessages.length, activeId, typingConv])

  // ---- Actions ----
  const openConversation = (id: string) => {
    setActiveId(id)
    setPickerFor(null)
    setConvs((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)))
  }

  const nowTime = () => new Date().toTimeString().slice(0, 5)

  const sendMessage = () => {
    const text = draft.trim()
    if (!text || !activeConv) return
    const id = `m-${Date.now().toString(36)}`
    setMessages((prev) => [
      ...prev,
      { id, convId: activeConv.id, senderId: YOU_ID, text, time: nowTime(), reactions: [] },
    ])
    setDraft('')
    if (activeConv.kind === 'dm' && activeConv.dmMemberId) {
      const replies = AUTO_REPLIES[activeConv.id] ?? []
      if (replies.length > 0) {
        const convId = activeConv.id
        const memberId = activeConv.dmMemberId
        const countInConv = messages.filter((m) => m.convId === convId).length
        const replyText = replies[countInConv % replies.length]
        setTypingConv(convId)
        if (typingTimer.current !== null) window.clearTimeout(typingTimer.current)
        typingTimer.current = window.setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `m-${Date.now().toString(36)}-r`,
              convId,
              senderId: memberId,
              text: replyText,
              time: nowTime(),
              reactions: [],
            },
          ])
          setTypingConv(null)
        }, 2000)
      }
    }
  }

  const attachFile = () => {
    if (!activeConv) return
    const attachedSoFar = messages.filter((m) => m.convId === activeConv.id && m.attachment).length
    const file = DEMO_FILES[attachedSoFar % DEMO_FILES.length]
    const id = `m-${Date.now().toString(36)}-a`
    setMessages((prev) => [
      ...prev,
      {
        id,
        convId: activeConv.id,
        senderId: YOU_ID,
        text: file.name,
        time: nowTime(),
        reactions: [],
        attachment: { name: file.name, size: file.size, kind: file.kind },
      },
    ])
  }

  const toggleReaction = (msgId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId) return m
        const existing = m.reactions.find((r) => r.emoji === emoji)
        let reactions: Message['reactions']
        if (existing) {
          if (existing.mine) {
            const count = existing.count - 1
            reactions =
              count <= 0
                ? m.reactions.filter((r) => r.emoji !== emoji)
                : m.reactions.map((r) => (r.emoji === emoji ? { ...r, count, mine: false } : r))
          } else {
            reactions = m.reactions.map((r) =>
              r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r,
            )
          }
        } else {
          reactions = [...m.reactions, { emoji, count: 1, mine: true }]
        }
        return { ...m, reactions }
      }),
    )
  }

  const createChannel = () => {
    const name = formName.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-')
    if (!name) {
      setFormError(t('channelForm.errorEmpty'))
      return
    }
    if (convs.some((c) => c.kind === 'channel' && c.name.toLowerCase() === name)) {
      setFormError(t('channelForm.errorDuplicate'))
      return
    }
    const id = `c-${Date.now().toString(36)}`
    const channel: Conversation = {
      id,
      kind: 'channel',
      name,
      description: formDesc.trim() || undefined,
      isPrivate: formPrivate,
      unread: 0,
    }
    setConvs((prev) => [...prev, channel])
    setFormError('')
    setFormName('')
    setFormDesc('')
    setFormPrivate(false)
    setShowForm(false)
    setFormNotice(t('channelForm.added'))
    window.setTimeout(() => setFormNotice(''), 4000)
    openConversation(id)
  }

  const resetDemo = () => {
    if (typingTimer.current !== null) window.clearTimeout(typingTimer.current)
    setTypingConv(null)
    setConvs(CONVERSATIONS)
    setMessages(MESSAGES)
    setActiveId('c-general')
    setDraft('')
    setSearch('')
    setShowForm(false)
    setPickerFor(null)
    try {
      localStorage.removeItem(CONVS_KEY)
      localStorage.removeItem(MSGS_KEY)
      localStorage.removeItem(ACTIVE_KEY)
    } catch {
      // storage unavailable
    }
  }

  const renderConvRow = (conv: Conversation) => {
    const last = lastMessageOf(conv.id)
    const isActive = conv.id === activeConv.id
    return (
      <li key={conv.id}>
        <button
          type="button"
          onClick={() => openConversation(conv.id)}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${
            isActive ? 'bg-violet-100 ring-1 ring-violet-200' : 'hover:bg-slate-100'
          }`}
        >
          {conv.kind === 'channel' ? (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
              {conv.isPrivate ? <Lock size={16} /> : <Hash size={18} />}
            </span>
          ) : (
            <span className="relative shrink-0">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white ${
                  MEMBER_MAP[conv.dmMemberId ?? '']?.color ?? 'bg-slate-500'
                }`}
              >
                {MEMBER_MAP[conv.dmMemberId ?? '']?.initials ?? '?'}
              </span>
              <span
                className={`absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full ring-2 ring-white ${
                  STATUS_DOT[MEMBER_MAP[conv.dmMemberId ?? '']?.status ?? 'offline']
                }`}
              />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
              <span className="truncate text-sm font-extrabold">
                {conv.kind === 'channel' ? `#${conv.name}` : conv.name}
              </span>
              {conv.unread > 0 && (
                <span className="shrink-0 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                  {nf.format(conv.unread)}
                </span>
              )}
            </span>
            <span className="block truncate text-xs text-slate-500">
              {last ? last.text : conv.description ?? ''}
            </span>
          </span>
          {last && <span className="shrink-0 text-[11px] font-semibold text-slate-400">{last.time}</span>}
        </button>
      </li>
    )
  }

  const channels = convs.filter((c) => c.kind === 'channel')
  const dms = convs.filter((c) => c.kind === 'dm')
  const typingMember =
    typingConv && typingConv === activeConv.id
      ? MEMBER_MAP[activeConv.dmMemberId ?? '']
      : undefined

  return (
    <div className="min-h-screen bg-violet-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-sm">
              <Chats size={26} weight="fill" />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{t('app.name')}</p>
              <p className="text-xs font-semibold text-slate-500">{t('app.tagline')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <GlobeHemisphereWest size={18} />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <ArrowsClockwise size={18} />
              {t('actions.reset')}
            </button>
          </div>
        </header>

        <div className="mt-6">
          <p className="text-sm font-semibold text-violet-700">{t('header.greeting')}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{t('header.title')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('header.subtitle')}</p>
        </div>

        {/* Stats row */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 p-5 text-white shadow-sm">
            <div className="flex items-center gap-2 text-violet-100">
              <ChatCircleText size={18} />
              <p className="text-sm font-semibold">{t('stats.unread')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(totalUnread)}</p>
            <p className="mt-1 text-xs text-violet-100">{t('stats.unreadSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <Chats size={18} />
              <p className="text-sm font-semibold">{t('stats.messages')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(totalMessages)}</p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.messagesSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <Circle size={18} weight="fill" className="text-emerald-500" />
              <p className="text-sm font-semibold">{t('stats.online')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">
              {nf.format(onlineCount)} / {nf.format(MEMBERS.length)}
            </p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.onlineSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <Hash size={18} />
              <p className="text-sm font-semibold">{t('stats.channels')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">
              {nf.format(channelCount)} + {nf.format(dmCount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.channelsSub')}</p>
          </div>
        </section>

        {/* Main 3-column layout */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)_240px]">
          {/* Conversation list */}
          <aside className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <label className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-violet-600">
              <MagnifyingGlass size={18} className="shrink-0 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('search.placeholder')}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={t('actions.cancel')}
                  className="shrink-0 rounded-full p-0.5 text-slate-500 hover:bg-slate-200"
                >
                  <X size={16} />
                </button>
              )}
            </label>
            <p className="mt-2 text-xs font-semibold text-slate-500">{t('search.hint')}</p>

            {search.trim().length >= 2 && (
              <section className="mt-3 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200">
                <p className="text-xs font-extrabold text-amber-900">
                  {t('search.title')} · {nf.format(searchResults.length)} {t('search.results')}
                </p>
                {searchResults.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">{t('search.noResults')}</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {searchResults.map((m) => {
                      const conv = convById.get(m.convId)
                      return (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => openConversation(m.convId)}
                            className="w-full rounded-lg bg-white px-3 py-2 text-start ring-1 ring-amber-200 hover:bg-amber-100"
                          >
                            <span className="block text-xs font-extrabold text-violet-700">
                              {conv?.kind === 'channel' ? `#${conv.name}` : conv?.name}
                            </span>
                            <span className="mt-0.5 block text-sm text-slate-700">
                              <Highlighted text={m.text} query={search} />
                            </span>
                            <span className="mt-0.5 block text-[11px] font-semibold text-slate-400">
                              {MEMBER_MAP[m.senderId]?.name ?? ''} · {m.time}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            )}

            <div className="mt-4 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-700">{t('sidebar.channels')}</h2>
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="flex items-center gap-1 rounded-full bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700"
              >
                <Plus size={14} weight="bold" />
                {t('sidebar.newChannel')}
              </button>
            </div>

            {showForm && (
              <div className="mt-3 rounded-xl bg-violet-50 p-3 ring-1 ring-violet-200">
                <p className="text-sm font-extrabold">{t('channelForm.title')}</p>
                <label className="mt-2 block">
                  <span className="mb-1 block text-xs font-bold text-slate-600">{t('channelForm.nameLabel')}</span>
                  <input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder={t('channelForm.namePlaceholder')}
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </label>
                <label className="mt-2 block">
                  <span className="mb-1 block text-xs font-bold text-slate-600">{t('channelForm.descLabel')}</span>
                  <input
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder={t('channelForm.descPlaceholder')}
                    className="w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                </label>
                <p className="mt-2 text-xs font-bold text-slate-600">{t('channelForm.visibility')}</p>
                <div className="mt-1 flex gap-2">
                  {([false, true] as const).map((priv) => (
                    <button
                      key={String(priv)}
                      type="button"
                      onClick={() => setFormPrivate(priv)}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold ring-1 transition-colors ${
                        formPrivate === priv
                          ? 'bg-violet-600 text-white ring-violet-600'
                          : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {priv ? <Lock size={13} /> : <Hash size={13} />}
                      {priv ? t('channelForm.private') : t('channelForm.public')}
                    </button>
                  ))}
                </div>
                {formError && (
                  <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                    {formError}
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={createChannel}
                    className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-700"
                  >
                    {t('channelForm.submit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false)
                      setFormError('')
                    }}
                    className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
                  >
                    {t('channelForm.cancel')}
                  </button>
                </div>
              </div>
            )}
            {formNotice && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                {formNotice}
              </p>
            )}

            <ul className="mt-2 space-y-1">{channels.map(renderConvRow)}</ul>

            <h2 className="mt-5 text-sm font-extrabold text-slate-700">{t('sidebar.directMessages')}</h2>
            <ul className="mt-2 space-y-1">{dms.map(renderConvRow)}</ul>
          </aside>

          {/* Chat view */}
          <section className="flex min-h-[540px] flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              {activeConv.kind === 'channel' ? (
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
                  {activeConv.isPrivate ? <Lock size={18} /> : <Hash size={20} />}
                </span>
              ) : (
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold text-white ${
                    MEMBER_MAP[activeConv.dmMemberId ?? '']?.color ?? 'bg-slate-500'
                  }`}
                >
                  {MEMBER_MAP[activeConv.dmMemberId ?? '']?.initials ?? '?'}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-extrabold">
                  {activeConv.kind === 'channel' ? `#${activeConv.name}` : activeConv.name}
                </h2>
                <p className="truncate text-xs text-slate-500">
                  {activeConv.kind === 'channel'
                    ? `${activeConv.description ?? ''} · ${nf.format(activeMembers.length)} ${t('chat.members')}`
                    : `${MEMBER_MAP[activeConv.dmMemberId ?? '']?.role ?? ''} · ${t(`members.${MEMBER_MAP[activeConv.dmMemberId ?? '']?.status ?? 'offline'}`)}`}
                </p>
              </div>
              {activeConv.kind === 'dm' && (
                <span className="hidden rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200 sm:block">
                  {t('chat.autoReplyNote')}
                </span>
              )}
            </div>

            <div ref={listRef} className="max-h-[480px] flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {activeMessages.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-lg font-extrabold">{t('chat.emptyTitle')}</p>
                  <p className="mt-1 text-sm text-slate-500">{t('chat.emptyText')}</p>
                </div>
              ) : (
                activeMessages.map((m) => {
                  const sender = MEMBER_MAP[m.senderId]
                  const mine = m.senderId === YOU_ID
                  return (
                    <div key={m.id} className={`flex gap-3 ${mine ? 'flex-row-reverse' : ''}`}>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ${
                          sender?.color ?? 'bg-slate-500'
                        }`}
                      >
                        {sender?.initials ?? '?'}
                      </span>
                      <div className={`min-w-0 max-w-[75%] ${mine ? 'text-end' : ''}`}>
                        <p className={`flex items-baseline gap-2 text-xs ${mine ? 'justify-end' : ''}`}>
                          <span className="font-extrabold text-slate-800">
                            {mine ? t('chat.you') : sender?.name}
                          </span>
                          <span className="font-semibold text-slate-400">{m.time}</span>
                        </p>
                        <div
                          className={`mt-1 inline-block rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                            mine
                              ? 'rounded-tr-sm bg-violet-600 text-white'
                              : 'rounded-tl-sm bg-slate-100 text-slate-800 ring-1 ring-slate-200'
                          }`}
                        >
                          {m.attachment ? (
                            <span className="block text-start">
                              <span className="flex items-center gap-2 font-bold">
                                <Paperclip size={16} />
                                {m.attachment.name}
                              </span>
                              <span className={`mt-1 block text-xs ${mine ? 'text-violet-100' : 'text-slate-500'}`}>
                                {m.attachment.kind} · {m.attachment.size} · {t('chat.fileNote')}
                              </span>
                              <span className={`mt-1 block text-[11px] ${mine ? 'text-violet-200' : 'text-slate-400'}`}>
                                {t('chat.demoFile')}
                              </span>
                            </span>
                          ) : (
                            <Highlighted text={m.text} query={search} />
                          )}
                        </div>
                        <div className={`mt-1.5 flex flex-wrap items-center gap-1.5 ${mine ? 'justify-end' : ''}`}>
                          {m.reactions.map((r) => (
                            <button
                              key={r.emoji}
                              type="button"
                              onClick={() => toggleReaction(m.id, r.emoji)}
                              className={`rounded-full px-2 py-0.5 text-xs font-bold ring-1 transition-colors ${
                                r.mine
                                  ? 'bg-violet-100 text-violet-800 ring-violet-300'
                                  : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {r.emoji} {nf.format(r.count)}
                            </button>
                          ))}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => setPickerFor(pickerFor === m.id ? null : m.id)}
                              aria-label="Add reaction"
                              className="flex items-center rounded-full bg-white px-2 py-0.5 text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"
                            >
                              <Smiley size={15} />
                            </button>
                            {pickerFor === m.id && (
                              <span className="absolute bottom-7 z-10 flex gap-1 rounded-full bg-white p-1.5 shadow-lg ring-1 ring-slate-200 start-0">
                                {REACTION_EMOJIS.map((emoji) => (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => {
                                      toggleReaction(m.id, emoji)
                                      setPickerFor(null)
                                    }}
                                    className="rounded-full px-1.5 py-0.5 text-lg transition-transform hover:scale-125"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
              {typingMember && (
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white ${typingMember.color}`}
                  >
                    {typingMember.initials}
                  </span>
                  <span className="rounded-2xl rounded-tl-sm bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600 ring-1 ring-slate-200">
                    {typingMember.name} {t('chat.typing')}
                    <span className="ms-1 inline-flex gap-1">
                      <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
                      <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                      <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                    </span>
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 px-5 py-4">
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={attachFile}
                  title={t('chat.attach')}
                  className="flex shrink-0 items-center gap-1 rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-bold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200"
                >
                  <Paperclip size={18} />
                  <span className="hidden sm:inline">{t('chat.attach')}</span>
                </button>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendMessage()
                  }}
                  placeholder={t('chat.typePlaceholder')}
                  className="min-w-0 flex-1 rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={!draft.trim()}
                  className="flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-40"
                >
                  <PaperPlaneTilt size={18} weight="fill" />
                  <span className="hidden sm:inline">{t('chat.send')}</span>
                </button>
              </div>
              <p className="mt-2 text-[11px] font-semibold text-slate-400">
                {t('chat.today')} · {t('chat.autoReplyNote')}
              </p>
            </div>
          </section>

          {/* Members list */}
          <aside className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2">
              <Users size={20} className="text-violet-600" />
              <h2 className="text-lg font-extrabold">{t('members.title')}</h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                {nf.format(onlineCount)} {t('members.online')}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('members.subtitle')}</p>
            <ul className="mt-4 space-y-3">
              {MEMBERS.map((m) => (
                <li key={m.id} className="flex items-center gap-3">
                  <span className="relative shrink-0">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-white ${m.color}`}>
                      {m.initials}
                    </span>
                    <span className={`absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full ring-2 ring-white ${STATUS_DOT[m.status]}`} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-extrabold">
                      {m.name}
                      {m.id === YOU_ID && (
                        <span className="ms-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-bold text-violet-800">
                          {t('members.you')}
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-slate-500">{m.role}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      m.status === 'online'
                        ? 'bg-emerald-100 text-emerald-800'
                        : m.status === 'away'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t(`members.${m.status}`)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl bg-violet-50 p-4 ring-1 ring-violet-100">
              <p className="text-sm font-extrabold text-violet-900">
                {nf.format(onlineCount)} {t('members.online')} · {nf.format(MEMBERS.filter((m) => m.status === 'away').length)} {t('members.away')} ·{' '}
                {nf.format(MEMBERS.filter((m) => m.status === 'offline').length)} {t('members.offline')}
              </p>
              <p className="mt-1 text-xs text-violet-700">
                {nf.format(MEMBERS.length)} {t('chat.members')} · {nf.format(totalMessages)} {t('stats.messages')}
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-8 border-t border-slate-200 pt-4 pb-2 text-center text-xs text-slate-500">
          <p>{t('footer.demo')}</p>
          <p className="mt-1">{t('footer.madeWith')}</p>
        </footer>
      </div>
    </div>
  )
}
