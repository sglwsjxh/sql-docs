// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Menu, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { NAV, TONE_DOT } from '@/lib/nav'
import { navigate, useRoute } from '@/lib/router'
import { cn } from '@/utils/cn'

/** 当前页面滚动到哪个小节 */
function useActiveSection() {
  const { page } = useRoute()
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const group = NAV.find((g) => g.page === page)
    if (!group || group.items.length === 0) {
      setActive(null)
      return
    }
    let raf = 0
    const update = () => {
      let cur: string | null = null
      for (const it of group.items) {
        const el = document.getElementById(`sec-${it.id}`)
        if (el && el.getBoundingClientRect().top <= 150) cur = it.id
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8
      if (atBottom) cur = group.items[group.items.length - 1].id
      setActive(cur)
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [page])

  return active
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { page } = useRoute()
  const active = useActiveSection()

  return (
    <nav className="space-y-5">
      {NAV.map((g) => {
        const isPage = page === g.page
        return (
          <div key={g.page || 'home'}>
            <a
              href={`#/${g.page}`}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors',
                isPage ? 'bg-ink-800/70 text-fg' : 'text-fg-2 hover:bg-ink-850 hover:text-fg',
              )}
            >
              <span className={cn('size-1.5 shrink-0 rounded-full', TONE_DOT[g.tone])} />
              <span className="shrink-0 text-[13px] font-semibold">{g.label}</span>
              <span className="ml-auto truncate text-[11px] text-fg-3">{g.desc}</span>
            </a>
            {g.items.length > 0 && (
              <ul className="mt-1 ml-[11px] space-y-0.5 border-l border-line pl-2.5">
                {g.items.map((it) => {
                  const on = isPage && active === it.id
                  return (
                    <li key={it.id}>
                      <a
                        href={`#/${g.page}/${it.id}`}
                        onClick={onNavigate}
                        className={cn(
                          'flex items-center gap-2 rounded-md px-2 py-1 text-[13px] transition-colors',
                          on ? 'bg-accent/12 text-accent' : 'text-fg-3 hover:bg-ink-850 hover:text-fg-2',
                        )}
                      >
                        <span className={cn('min-w-0', it.mono && 'font-mono text-[12.5px]')}>{it.label}</span>
                        {it.cn && <span className="ml-auto shrink-0 text-[11px] whitespace-nowrap opacity-75">{it.cn}</span>}
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}

type Entry = { path: string; label: string; mono?: boolean; group: string; keywords: string }

function buildEntries(): Entry[] {
  return NAV.flatMap((g) => [
    { path: g.page, label: g.label, group: g.desc, keywords: g.desc },
    ...g.items.map((it) => ({
      path: `${g.page}/${it.id}`,
      label: it.label,
      mono: it.mono,
      group: g.label,
      keywords: [it.cn, it.keywords].filter(Boolean).join(' '),
    })),
  ])
}

/** ⌘K 命令面板：快速跳到某个命令 */
function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const entries = useMemo(buildEntries, [])
  const results = useMemo(() => {
    const k = q.trim().toLowerCase()
    if (!k) return entries
    return entries.filter((e) => `${e.label} ${e.group} ${e.keywords}`.toLowerCase().includes(k))
  }, [q, entries])

  useEffect(() => {
    if (open) {
      setQ('')
      setSel(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])
  useEffect(() => setSel(0), [q])

  const choose = (e: Entry) => {
    navigate(e.path)
    onClose()
  }
  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault()
      setSel((s) => Math.min(results.length - 1, s + 1))
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault()
      setSel((s) => Math.max(0, s - 1))
    } else if (ev.key === 'Enter' && results[sel]) {
      ev.preventDefault()
      choose(results[sel])
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="搜索命令"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onKeyDown={onKey}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-line-2 bg-ink-900 shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-3.5">
              <Search className="size-4 text-fg-3" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="搜索命令：SELECT、授权、视图…"
                className="h-11 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-fg-3"
              />
              <button type="button" onClick={onClose} aria-label="关闭" className="rounded p-1 text-fg-3 hover:text-fg">
                <X className="size-4" />
              </button>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-1.5">
              {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-fg-3">没有找到匹配的命令</li>}
              {results.map((e, i) => (
                <li key={e.path}>
                  <button
                    type="button"
                    onMouseEnter={() => setSel(i)}
                    onClick={() => choose(e)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm',
                      i === sel ? 'bg-accent/15 text-fg' : 'text-fg-2',
                    )}
                  >
                    <span className={cn(e.mono && 'font-mono')}>{e.label}</span>
                    <span className="ml-auto text-xs text-fg-3">{e.group}</span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

function PageNav() {
  const { page } = useRoute()
  const idx = NAV.findIndex((g) => g.page === page)
  const prev = idx > 0 ? NAV[idx - 1] : null
  const next = idx >= 0 && idx < NAV.length - 1 ? NAV[idx + 1] : null
  if (!prev && !next) return null

  const card = 'group rounded-xl border border-line bg-ink-900/50 p-4 transition-colors hover:border-line-2 hover:bg-ink-850'
  return (
    <div className="mt-14 grid gap-3 sm:grid-cols-2">
      {prev ? (
        <a href={`#/${prev.page}`} className={card}>
          <div className="flex items-center gap-1 text-xs text-fg-3">
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            上一章
          </div>
          <div className="mt-1 text-[15px] font-medium text-fg">
            {prev.label}
            <span className="ml-2 text-xs font-normal text-fg-3">{prev.desc}</span>
          </div>
        </a>
      ) : (
        <div />
      )}
      {next && (
        <a href={`#/${next.page}`} className={cn(card, 'sm:text-right')}>
          <div className="flex items-center gap-1 text-xs text-fg-3 sm:justify-end">
            下一章
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
          <div className="mt-1 text-[15px] font-medium text-fg">
            {next.label}
            <span className="ml-2 text-xs font-normal text-fg-3">{next.desc}</span>
          </div>
        </a>
      )}
    </div>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { page } = useRoute()
  const [drawer, setDrawer] = useState(false)
  const [palette, setPalette] = useState(false)

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((v) => !v)
      } else if (e.key === 'Escape') {
        setPalette(false)
        setDrawer(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => setDrawer(false), [page])

  return (
    <div className="min-h-screen">
      {/* 顶栏 */}
      <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-line bg-ink-950/85 backdrop-blur-md">
        <div className="flex h-full items-center gap-3 px-4 lg:px-5">
          <button
            type="button"
            aria-label="打开目录"
            onClick={() => setDrawer(true)}
            className="grid size-9 place-items-center rounded-lg text-fg-2 hover:bg-ink-850 hover:text-fg lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <a href="#/" className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-md border border-accent/30 bg-accent/15 font-mono text-[11px] font-bold text-accent">
              SQL
            </span>
            <span className="text-[15px] font-semibold text-fg">SQL 基础文档</span>
          </a>
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="ml-auto flex items-center gap-2 rounded-lg border border-line bg-ink-900 px-2.5 py-1.5 text-xs text-fg-3 transition-colors hover:border-line-2 hover:text-fg-2"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">搜索命令…</span>
            <kbd className="hidden rounded border border-line px-1 font-mono text-[10px] sm:inline">⌘K</kbd>
          </button>
        </div>
      </header>

      {/* 桌面侧边栏 */}
      <aside className="fixed top-14 bottom-0 left-0 hidden w-64 overflow-y-auto border-r border-line bg-ink-900/40 px-3 py-5 lg:block">
        <SidebarNav />
      </aside>

      {/* 手机抽屉 */}
      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
              className="absolute inset-0 bg-black/60"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-line bg-ink-900 px-3 py-4"
            >
              <div className="mb-4 flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-fg">目录</span>
                <button type="button" aria-label="关闭目录" onClick={() => setDrawer(false)} className="rounded p-1 text-fg-3 hover:text-fg">
                  <X className="size-4" />
                </button>
              </div>
              <SidebarNav onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 正文 */}
      <main className="pt-14 lg:pl-64">
        <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-8 sm:py-12">
          <motion.div
            key={page || 'home'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
          <PageNav />
          <footer className="mt-12 border-t border-line/70 pt-6 text-xs leading-relaxed text-fg-3">
            SQL 基础文档 · 语法以标准 SQL 为准，不同数据库（MySQL、PostgreSQL、SQL Server、Oracle）写法略有差异
          </footer>
        </div>
      </main>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  )
}

