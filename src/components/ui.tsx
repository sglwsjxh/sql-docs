// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { useState, type ReactNode } from 'react'
import { AlertTriangle, Check, Copy, Info, Lightbulb } from 'lucide-react'
import { cn } from '@/utils/cn'
import { TONE_BADGE, TONE_DOT, type Tone } from '@/lib/nav'
import { SqlCode } from './SqlCode'

/** 行内代码 */
export function Ic({ children }: { children: ReactNode }) {
  return <code className="ic">{children}</code>
}

/** 表格里的 SQL 片段（允许换行） */
export function Sql({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[13px] text-[#c7d2ff]">{children}</code>
}

/** 卡片里的小段代码 */
export function MiniCode({ code }: { code: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-md border border-line bg-ink-950/70 px-3 py-2 font-mono text-[12px] leading-[1.65]">
      <SqlCode code={code} />
    </pre>
  )
}

/** 静态 SQL 代码块（带复制按钮） */
export function CodeBlock({ code, label = 'SQL' }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard
      ?.writeText(code)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1500)
      })
      .catch(() => {})
  }
  return (
    <div className="my-4 overflow-hidden rounded-lg border border-line bg-ink-950/70">
      <div className="flex items-center justify-between border-b border-line/70 bg-ink-850/50 px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-fg-3">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-fg-3 transition-colors hover:bg-ink-800 hover:text-fg-2"
        >
          {copied ? <Check className="size-3 text-good" /> : <Copy className="size-3" />}
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      <pre className="overflow-x-auto px-3.5 py-3 font-mono text-[13px] leading-[1.75]">
        <SqlCode code={code} />
      </pre>
    </div>
  )
}

/** 静态查询结果表 */
export function ResultTable({
  columns,
  rows,
  caption,
}: {
  columns: string[]
  rows: (string | number | null)[][]
  caption?: string
}) {
  return (
    <div className="my-4 inline-block max-w-full overflow-x-auto rounded-lg border border-line bg-ink-900/50 align-top">
      <table className="text-[13px]">
        <thead>
          <tr className="bg-ink-800/70">
            {columns.map((c) => (
              <th key={c} className="border-b border-line px-3.5 py-2 text-left font-mono font-medium whitespace-nowrap text-fg">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line/60 last:border-0">
              {r.map((v, j) => (
                <td
                  key={j}
                  className={cn('px-3.5 py-2 whitespace-nowrap', typeof v === 'number' && 'font-mono tabular-nums')}
                >
                  {v ?? <span className="text-fg-3 italic">NULL</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {caption && <div className="border-t border-line/60 px-3.5 py-1.5 text-[11px] text-fg-3">{caption}</div>}
    </div>
  )
}

/** 提示框 */
export function Callout({
  kind = 'tip',
  title,
  children,
}: {
  kind?: 'tip' | 'warn' | 'note'
  title?: string
  children: ReactNode
}) {
  const styles = {
    tip: 'border-accent/30 bg-accent/[0.06]',
    warn: 'border-warn/30 bg-warn/[0.06]',
    note: 'border-line-2 bg-ink-850/60',
  }[kind]
  const iconColor = { tip: 'text-accent', warn: 'text-warn', note: 'text-fg-3' }[kind]
  const Icon = { tip: Lightbulb, warn: AlertTriangle, note: Info }[kind]
  return (
    <div className={cn('my-4 flex gap-3 rounded-lg border px-3.5 py-3 text-[14px] leading-[1.8]', styles)}>
      <Icon className={cn('mt-1 size-4 shrink-0', iconColor)} />
      <div className="min-w-0 text-fg-2">
        {title && <span className="mr-1.5 font-semibold text-fg">{title}</span>}
        {children}
      </div>
    </div>
  )
}

/** 文档里的说明表格 */
export function InfoTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-4 overflow-x-auto">
      <table className="doc-table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** 页面标题区 */
export function PageHeader({
  tone,
  badge,
  title,
  lead,
}: {
  tone: Tone
  badge: string
  title: string
  lead: ReactNode
}) {
  return (
    <header className="border-b border-line pb-8">
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs',
          TONE_BADGE[tone],
        )}
      >
        <span className={cn('size-1.5 rounded-full', TONE_DOT[tone])} />
        {badge}
      </span>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-fg sm:text-[34px]">{title}</h1>
      <p className="mt-3 max-w-[66ch] text-[16px] leading-[1.8] text-fg-2">{lead}</p>
    </header>
  )
}

/** 正文里的一节（带锚点） */
export function Section({
  id,
  cmd,
  title,
  gloss,
  children,
}: {
  id: string
  /** 等宽字体显示的命令名 */
  cmd?: string
  /** 普通标题 */
  title?: string
  gloss?: string
  children: ReactNode
}) {
  return (
    <section
      id={`sec-${id}`}
      className="mt-10 scroll-mt-20 border-t border-line/80 pt-10 first-of-type:mt-0 first-of-type:border-0 first-of-type:pt-8"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {cmd ? (
          <h2 className="font-mono text-[22px] font-semibold tracking-tight text-fg sm:text-2xl">{cmd}</h2>
        ) : (
          <h2 className="text-[22px] font-semibold tracking-tight text-fg sm:text-2xl">{title}</h2>
        )}
        {gloss && <span className="text-sm text-fg-3">{gloss}</span>}
      </div>
      <div className="doc mt-3">{children}</div>
    </section>
  )
}

