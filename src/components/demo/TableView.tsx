// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { KeyRound, Link2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Ticker } from './parts'

export const ROW_H = 44
export const HEAD_H = 50
export const SPRING = { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.8 }

export type ColTone = 'default' | 'dim' | 'new' | 'changed' | 'key'

export type Column = {
  key: string
  name: string
  /** 第二行小字：数据类型 */
  type?: string
  width: number
  /** 折叠这一列（宽度动画到 0） */
  hidden?: boolean
  tone?: ColTone
  /** 取代 type 显示的短标签，如“主键” */
  badge?: string
  pk?: boolean
  fk?: boolean
}

export type RowData = { id: string | number; [key: string]: unknown }

export type RowTone = 'default' | 'match' | 'dim' | 'new' | 'changed' | 'removed' | 'gone'

const ROW_OPACITY: Record<RowTone, number> = {
  default: 1,
  match: 1,
  dim: 0.3,
  new: 1,
  changed: 1,
  removed: 0.85,
  gone: 0,
}

const ROW_CLASS: Record<RowTone, string> = {
  default: 'border-l-2 border-l-transparent',
  match: 'border-l-2 border-l-accent bg-accent/10',
  dim: 'border-l-2 border-l-transparent',
  new: 'border-l-2 border-l-good bg-good/10',
  changed: 'border-l-2 border-l-warn bg-warn/10',
  removed: 'border-l-2 border-l-bad bg-bad/10',
  gone: 'border-l-2 border-l-transparent',
}

const CELL_CLASS: Record<RowTone, string> = {
  default: '',
  match: 'text-accent',
  dim: 'opacity-30',
  new: 'text-good',
  changed: 'text-warn',
  removed: 'text-bad line-through',
  gone: '',
}

const HEADER_TONE: Record<ColTone, string> = {
  default: '',
  dim: '',
  new: 'bg-good/10 [&>div:first-child]:text-good [&>div:last-child]:text-good/80',
  changed: 'bg-warn/10 [&>div:first-child]:text-warn [&>div:last-child]:text-warn/80',
  key: 'bg-accent/10 [&>div:first-child]:text-accent [&>div:last-child]:text-accent/80',
}

type Props<T extends RowData> = {
  columns: Column[]
  rows: T[]
  /** 自定义每行的纵向位置（排序、分组时用） */
  rowY?: (row: T, index: number) => number
  rowTone?: (row: T, index: number) => RowTone
  cellTone?: (row: T, col: Column) => RowTone | undefined
  renderCell?: (row: T, col: Column, index: number) => ReactNode
  /** 行尾的小标签 */
  rowBadge?: (row: T, index: number) => ReactNode
  /** 行的透明度延迟（扫描效果） */
  rowDelay?: (row: T, index: number) => number
  exitDelay?: (row: T, index: number) => number
  colDelay?: (col: Column, index: number) => number
  bodyHeight?: number
  minWidth?: number
  animateMount?: boolean
  empty?: ReactNode
  onRowClick?: (row: T) => void
  className?: string
}

export function TableView<T extends RowData>({
  columns,
  rows,
  rowY,
  rowTone,
  cellTone,
  renderCell,
  rowBadge,
  rowDelay,
  exitDelay,
  colDelay,
  bodyHeight,
  minWidth,
  animateMount = false,
  empty,
  onRowClick,
  className,
}: Props<T>) {
  const visibleWidth = columns.reduce((s, c) => s + (c.hidden ? 0 : c.width), 0)
  const bodyH = bodyHeight ?? rows.length * ROW_H

  return (
    <motion.div
      data-table=""
      animate={{ width: visibleWidth }}
      transition={SPRING}
      style={{ width: visibleWidth, minWidth }}
      className={cn('relative rounded-lg border border-line bg-ink-900/85', className)}
    >
      {/* 表头 */}
      <div
        className="flex overflow-hidden rounded-t-lg border-b border-line-2 bg-ink-800/90"
        style={{ height: HEAD_H }}
      >
        <AnimatePresence initial={animateMount}>
          {columns.map((col, i) => (
            <motion.div
              key={col.key}
              data-col={col.key}
              initial={{ width: 0, opacity: 0, paddingLeft: 0, paddingRight: 0 }}
              animate={{
                width: col.hidden ? 0 : col.width,
                opacity: col.hidden ? 0 : col.tone === 'dim' ? 0.35 : 1,
                paddingLeft: col.hidden ? 0 : 10,
                paddingRight: col.hidden ? 0 : 10,
              }}
              exit={{ width: 0, opacity: 0, paddingLeft: 0, paddingRight: 0 }}
              transition={{ ...SPRING, delay: colDelay?.(col, i) ?? 0 }}
              className={cn(
                'flex shrink-0 flex-col justify-center overflow-hidden px-2.5 transition-colors duration-300',
                HEADER_TONE[col.tone ?? 'default'],
              )}
            >
              <div className="flex items-center gap-1 font-mono text-[13px] leading-tight font-medium whitespace-nowrap text-fg">
                {col.pk && <KeyRound className="size-3 shrink-0 text-warn" />}
                {col.fk && <Link2 className="size-3 shrink-0 text-ddl" />}
                <span>{col.name}</span>
              </div>
              {(col.type || col.badge) && (
                <div className="font-mono text-[10px] leading-tight whitespace-nowrap text-fg-3">
                  <Ticker value={col.badge ?? col.type} className="h-3.5" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 数据行：绝对定位，方便整行移动 */}
      <div className="relative" style={{ height: bodyH }}>
        <AnimatePresence initial={false}>
          {rows.map((row, i) => {
            const tone = rowTone?.(row, i) ?? 'default'
            const y = rowY ? rowY(row, i) : i * ROW_H
            const delay = rowDelay?.(row, i) ?? 0
            return (
              <motion.div
                key={row.id}
                initial={{ opacity: 0, y: y - 16 }}
                animate={{ opacity: ROW_OPACITY[tone], y, width: visibleWidth }}
                exit={{
                  opacity: 0,
                  x: 36,
                  scale: 0.96,
                  transition: { duration: 0.3, ease: 'easeIn', delay: exitDelay?.(row, i) ?? 0 },
                }}
                transition={{
                  ...SPRING,
                  opacity: { duration: 0.3, delay },
                  x: { duration: 0.3, delay },
                }}
                style={{ width: visibleWidth, height: ROW_H }}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'absolute top-0 left-0 flex border-b border-line/70 transition-colors duration-300',
                  ROW_CLASS[tone],
                  onRowClick && 'cursor-pointer hover:bg-ink-800/60',
                )}
              >
                <AnimatePresence initial={false}>
                  {columns.map((col) => {
                    const ct = cellTone?.(row, col)
                    const value = renderCell ? renderCell(row, col, i) : (row[col.key] as ReactNode)
                    return (
                      <motion.div
                        key={col.key}
                        data-cell={col.key}
                        initial={{ width: 0, opacity: 0, paddingLeft: 0, paddingRight: 0 }}
                        animate={{
                          width: col.hidden ? 0 : col.width,
                          opacity: col.hidden ? 0 : 1,
                          paddingLeft: col.hidden ? 0 : 10,
                          paddingRight: col.hidden ? 0 : 10,
                        }}
                        exit={{ width: 0, opacity: 0, paddingLeft: 0, paddingRight: 0 }}
                        transition={SPRING}
                        className={cn(
                          'flex shrink-0 items-center overflow-hidden px-2.5 text-[14px] whitespace-nowrap',
                          typeof row[col.key] === 'number' && 'font-mono tabular-nums',
                          ct && CELL_CLASS[ct],
                        )}
                      >
                        {value}
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
                {rowBadge?.(row, i)}
              </motion.div>
            )
          })}
        </AnimatePresence>
        {rows.length === 0 && empty}
      </div>
    </motion.div>
  )
}

