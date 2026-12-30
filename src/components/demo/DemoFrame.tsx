// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion, useInView } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shield, User } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { SqlCode } from '@/components/SqlCode'

export type DemoStep = {
  title: string
  caption: ReactNode
  /** 这一步执行的 SQL；不填则沿用上一步的 */
  sql?: string
  /** SQL 里要划重点的片段 */
  marks?: string[]
  /** 谁在执行 */
  actor?: string
  /** 打字机效果 */
  typed?: boolean
  /** 停留时间（毫秒） */
  duration?: number
  tone?: 'ok' | 'bad' | 'warn'
}

const ACTOR_STYLE: Record<string, string> = {
  管理员: 'border-warn/35 bg-warn/10 text-warn',
  小王: 'border-ddl/35 bg-ddl/10 text-ddl',
  小李: 'border-view/35 bg-view/10 text-view',
}

const TONE_TITLE = {
  default: 'text-fg',
  ok: 'text-good',
  bad: 'text-bad',
  warn: 'text-warn',
}

function usePlayer(steps: DemoStep[]) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const started = useRef(false)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [run, setRun] = useState(0)
  const last = steps.length - 1

  // 第一次滚进视口时自动播放
  useEffect(() => {
    if (inView && !started.current) {
      started.current = true
      setPlaying(true)
    }
  }, [inView])

  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(
      () => {
        if (step >= last) setPlaying(false)
        else setStep(step + 1)
      },
      steps[step].duration ?? 2800,
    )
    return () => window.clearTimeout(id)
  }, [playing, step, last, steps])

  const go = (s: number) => {
    setPlaying(false)
    setStep(Math.min(last, Math.max(0, s)))
  }
  const toggle = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (step >= last) setStep(0)
    setRun((r) => r + 1)
    setPlaying(true)
  }
  return { ref, step, playing, run, go, toggle }
}

function useTypewriter(sql: string | undefined, typed: boolean) {
  const [reveal, setReveal] = useState<number | undefined>(undefined)
  useEffect(() => {
    if (!typed || !sql) {
      setReveal(undefined)
      return
    }
    let n = 0
    setReveal(0)
    const id = window.setInterval(() => {
      n += 2
      setReveal(n)
      if (n >= sql.length) window.clearInterval(id)
    }, 24)
    return () => window.clearInterval(id)
  }, [sql, typed])
  return reveal
}

function ActorChip({ name }: { name: string }) {
  const admin = name === '管理员'
  return (
    <span
      className={cn(
        'mt-0.5 flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
        ACTOR_STYLE[name] ?? 'border-line-2 bg-ink-800 text-fg-2',
      )}
    >
      {admin ? <Shield className="size-3" /> : <User className="size-3" />}
      {name}
    </span>
  )
}

const ICON_BTN =
  'grid size-8 place-items-center rounded-lg border border-line bg-ink-800/80 text-fg-2 transition-colors hover:border-line-2 hover:text-fg disabled:pointer-events-none disabled:opacity-35'

/**
 * 动画演示的外框：SQL 栏 + 舞台 + 步骤说明 + 播放控制。
 * children 接收当前步骤编号，舞台内容自己根据它变化。
 */
export function DemoFrame({
  title,
  steps,
  children,
  footer,
}: {
  title: string
  steps: DemoStep[]
  children: (step: number) => ReactNode
  footer?: ReactNode
}) {
  const { ref, step, playing, run, go, toggle } = usePlayer(steps)
  const cur = steps[step]
  let sqlIdx = step
  while (sqlIdx > 0 && !steps[sqlIdx].sql) sqlIdx--
  const sql = steps[sqlIdx].sql
  const reveal = useTypewriter(sql, cur.typed === true && sqlIdx === step)
  const duration = cur.duration ?? 2800

  return (
    <div
      ref={ref}
      data-demo={title}
      className="my-7 overflow-hidden rounded-xl border border-line bg-ink-900/70 shadow-[inset_0_1px_0_rgba(255,255,255,.03)]"
    >
      {/* 顶栏 */}
      <div className="flex items-center gap-2.5 border-b border-line bg-ink-850/60 px-4 py-2.5">
        <span className={cn('size-2 shrink-0 rounded-full bg-accent', playing && 'animate-pulse')} />
        <span className="shrink-0 text-xs font-medium text-fg-2">动画演示</span>
        <span className="text-fg-3">·</span>
        <span className="truncate font-mono text-xs text-fg">{title}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`跳到第 ${i + 1} 步`}
              onClick={() => go(i)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === step ? 'w-6 bg-accent' : 'w-1.5 bg-line-2 hover:bg-fg-3',
              )}
            />
          ))}
        </div>
      </div>

      {/* SQL 栏 */}
      {sql && (
        <div className="relative border-b border-line bg-ink-950/60 px-4 py-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={sqlIdx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex items-start gap-3"
            >
              {cur.actor && <ActorChip name={cur.actor} />}
              <pre className="min-w-0 flex-1 font-mono text-[13px] leading-[1.7] whitespace-pre-wrap break-words">
                <SqlCode code={sql} marks={cur.marks} reveal={reveal} />
              </pre>
            </motion.div>
          </AnimatePresence>
          {playing && (
            <motion.div
              key={`${run}-${step}`}
              className="absolute bottom-0 left-0 h-[2px] bg-accent/80"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: duration / 1000, ease: 'linear' }}
            />
          )}
        </div>
      )}

      {/* 舞台 */}
      <div className="stage-grid px-3 py-6 sm:px-6">{children(step)}</div>

      {/* 说明 + 控制 */}
      <div className="flex flex-col gap-3 border-t border-line bg-ink-850/60 px-4 py-3 sm:flex-row sm:items-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="min-w-0 flex-1"
          >
            <div className={cn('text-sm font-semibold', TONE_TITLE[cur.tone ?? 'default'])}>{cur.title}</div>
            <div className="mt-0.5 text-[13px] leading-relaxed text-fg-2">{cur.caption}</div>
          </motion.div>
        </AnimatePresence>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] text-fg-3 tabular-nums">
            {step + 1} / {steps.length}
          </span>
          <button type="button" aria-label="上一步" onClick={() => go(step - 1)} disabled={step === 0} className={ICON_BTN}>
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label={playing ? '暂停' : '播放'}
            onClick={toggle}
            className={cn(ICON_BTN, 'border-accent/40 bg-accent/15 text-accent hover:border-accent/60 hover:text-accent')}
          >
            {playing ? <Pause className="size-4" /> : step === steps.length - 1 ? <RotateCcw className="size-4" /> : <Play className="size-4" />}
          </button>
          <button
            type="button"
            aria-label="下一步"
            onClick={() => go(step + 1)}
            disabled={step === steps.length - 1}
            className={ICON_BTN}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      {footer}
    </div>
  )
}

