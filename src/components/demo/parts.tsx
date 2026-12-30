// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { Eye, Table2 } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import type { Column } from './TableView'

/** 按列的 key 读取行里的值（演示里行是具体的类型，没有索引签名） */
export function cellValue(row: object, col: Column): ReactNode {
  return (row as Record<string, unknown>)[col.key] as ReactNode
}

/** 数字/文本翻牌：旧值向上滑出，新值从下方滑入 */
export function Ticker({ value, className }: { value: ReactNode; className?: string }) {
  return (
    <span className={cn('relative inline-flex h-6 items-center overflow-hidden', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** 报错时抖一抖 */
export function Shake({
  active,
  children,
  className,
}: {
  active: boolean
  children: ReactNode
  className?: string
}) {
  const controls = useAnimationControls()
  useEffect(() => {
    if (active) controls.start({ x: [0, -9, 9, -6, 6, -3, 0], transition: { duration: 0.5 } })
    else controls.set({ x: 0 })
  }, [active, controls])
  return (
    <motion.div animate={controls} className={className}>
      {children}
    </motion.div>
  )
}

/** 弹出来 */
export function Pop({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.span
      initial={{ opacity: 0, y: -10, scale: 0.6 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22, delay }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.span>
  )
}

const TOAST = {
  ok: 'border-good/35 bg-good/10 text-good',
  bad: 'border-bad/35 bg-bad/10 text-bad',
  warn: 'border-warn/35 bg-warn/10 text-warn',
  info: 'border-accent/35 bg-accent/10 text-accent',
}

/** 舞台底部的结果提示 */
export function Toast({ kind, children }: { kind: keyof typeof TOAST; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.97 }}
      transition={{ duration: 0.22 }}
      className={cn(
        'flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] whitespace-nowrap',
        TOAST[kind],
      )}
    >
      {children}
    </motion.div>
  )
}

/** 固定高度的提示位，避免舞台高度跳动 */
export function ToastSlot({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex h-8 items-center justify-center">
      <AnimatePresence mode="wait">{children}</AnimatePresence>
    </div>
  )
}

const BADGE = {
  good: 'border-good/40 bg-good/10 text-good',
  warn: 'border-warn/40 bg-warn/10 text-warn',
  bad: 'border-bad/40 bg-bad/10 text-bad',
  accent: 'border-accent/40 bg-accent/10 text-accent',
}

/** 行尾的小标签（挂在行右侧） */
export function RowBadge({
  tone,
  delay = 0,
  children,
}: {
  tone: keyof typeof BADGE
  delay?: number
  children: ReactNode
}) {
  return (
    <span className="absolute top-1/2 left-full ml-2.5 -translate-y-1/2">
      <motion.span
        initial={{ opacity: 0, scale: 0.5, x: -6 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24, delay }}
        className={cn(
          'flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
          BADGE[tone],
        )}
      >
        {children}
      </motion.span>
    </span>
  )
}

/** 表格上方的小标题：表名 + 身份 */
export function TableLabel({
  name,
  tag,
  tone = 'default',
}: {
  name: string
  tag?: string
  tone?: 'default' | 'view' | 'warn' | 'bad'
}) {
  const tagStyle = {
    default: 'border-line-2 bg-ink-800 text-fg-2',
    view: 'border-view/40 bg-view/10 text-view',
    warn: 'border-warn/40 bg-warn/10 text-warn',
    bad: 'border-bad/40 bg-bad/10 text-bad',
  }[tone]
  return (
    <div className="mb-2 flex h-6 items-center gap-1.5">
      {tone === 'view' ? (
        <Eye className="size-3.5 text-view" />
      ) : (
        <Table2 className="size-3.5 text-fg-3" />
      )}
      <span className="font-mono text-[13px] font-medium text-fg">{name}</span>
      {tag && (
        <span className={cn('rounded border px-1.5 py-0.5 text-[10px] leading-none', tagStyle)}>{tag}</span>
      )}
    </div>
  )
}

