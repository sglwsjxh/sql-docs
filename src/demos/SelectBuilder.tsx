// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { useState } from 'react'
import { Check } from 'lucide-react'
import { SqlCode } from '@/components/SqlCode'
import { TableLabel } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { TableView, type Column } from '@/components/demo/TableView'
import { studentCols, students } from '@/data/sample'
import { cn } from '@/utils/cn'

/** 动手试试：勾选列、拖动分数线，SQL 和表格实时变化 */
export function SelectBuilder() {
  const [selected, setSelected] = useState<string[]>(['name', 'score'])
  const [min, setMin] = useState(80)
  const [useWhere, setUseWhere] = useState(true)

  const toggle = (key: string) => {
    setSelected((cur) => {
      if (cur.includes(key)) return cur.length > 1 ? cur.filter((k) => k !== key) : cur
      return studentCols.map((c) => c.key).filter((k) => k === key || cur.includes(k))
    })
  }

  const cols: Column[] = studentCols.map((c) => ({ ...c, hidden: !selected.includes(c.key) }))
  const matched = students.filter((s) => !useWhere || s.score >= min)
  const sql = `SELECT ${selected.join(', ')} FROM students${useWhere ? ` WHERE score >= ${min}` : ''};`

  return (
    <div data-demo="SELECT builder" className="my-7 overflow-hidden rounded-xl border border-line bg-ink-900/70">
      <div className="flex items-center gap-2.5 border-b border-line bg-ink-850/60 px-4 py-2.5">
        <span className="size-2 rounded-full bg-good" />
        <span className="text-xs font-medium text-fg-2">动手试试</span>
        <span className="text-fg-3">·</span>
        <span className="font-mono text-xs text-fg">SELECT</span>
      </div>

      <div className="border-b border-line bg-ink-950/60 px-4 py-3">
        <pre className="font-mono text-[13px] leading-[1.7] whitespace-pre-wrap break-words">
          <SqlCode code={sql} marks={useWhere ? [`WHERE score >= ${min}`] : undefined} />
        </pre>
      </div>

      <div className="stage-grid px-3 py-6 sm:px-6">
        <Stage designWidth={340}>
          <div style={{ width: 288 }}>
            <TableLabel name="students" />
            <TableView
              columns={cols}
              rows={students}
              rowTone={(row) => {
                if (!useWhere) return 'default'
                return (row.score as number) >= min ? 'match' : 'dim'
              }}
            />
          </div>
        </Stage>
      </div>

      <div className="flex flex-col gap-3 border-t border-line bg-ink-850/60 px-4 py-3 text-[13px] sm:flex-row sm:items-center sm:gap-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-fg-3">选哪些列</span>
          {studentCols.map((c) => {
            const on = selected.includes(c.key)
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => toggle(c.key)}
                aria-pressed={on}
                className={cn(
                  'flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-xs transition-colors',
                  on
                    ? 'border-accent/50 bg-accent/15 text-accent'
                    : 'border-line bg-ink-800/60 text-fg-3 hover:text-fg-2',
                )}
              >
                <Check className={cn('size-3', !on && 'opacity-0')} />
                {c.name}
              </button>
            )
          })}
        </div>

        <label className="flex items-center gap-2 text-fg-2">
          <input
            type="checkbox"
            checked={useWhere}
            onChange={(e) => setUseWhere(e.target.checked)}
            className="size-3.5 accent-[#7c9cff]"
          />
          <span className="font-mono text-xs text-fg-3">WHERE</span>
          <span className="font-mono text-xs">score &gt;=</span>
          <input
            type="range"
            min={60}
            max={95}
            step={5}
            value={min}
            disabled={!useWhere}
            onChange={(e) => setMin(Number(e.target.value))}
            className="w-28 accent-[#7c9cff] disabled:opacity-40"
          />
          <span className="w-6 font-mono text-xs tabular-nums text-fg">{min}</span>
        </label>

        <span className="text-fg-3 sm:ml-auto">
          命中 <span className="font-mono tabular-nums text-fg">{matched.length}</span> / 6 行
        </span>
      </div>
    </div>
  )
}

