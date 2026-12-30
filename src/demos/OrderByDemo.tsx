// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { motion } from 'framer-motion'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, TableLabel } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { ROW_H, SPRING, TableView, type Column } from '@/components/demo/TableView'
import { CLASS_TONE, studentCols, students, type Student } from '@/data/sample'
import { cn } from '@/utils/cn'

const CLASS_ORDER: Record<string, number> = { 一班: 0, 二班: 1, 三班: 2 }

const orders: Student[][] = [
  students,
  [...students].sort((a, b) => a.score - b.score),
  [...students].sort((a, b) => b.score - a.score),
  [...students].sort((a, b) => CLASS_ORDER[a.class] - CLASS_ORDER[b.class] || b.score - a.score),
]
const rank = orders.map((arr) => new Map(arr.map((s, i) => [s.id, i])))

const steps: DemoStep[] = [
  {
    title: '不写 ORDER BY',
    caption: '不排序时，数据库返回行的顺序是不确定的。加上 ORDER BY 才有保证。',
    sql: 'SELECT * FROM students\nORDER BY score ASC;',
    typed: true,
    duration: 3800,
  },
  {
    title: '① ASC：升序',
    caption: '成绩从低到高（67 → 92）。ASC 是默认值，可以省略不写。',
    marks: ['ORDER BY score ASC'],
    duration: 3600,
  },
  {
    title: '② DESC：降序',
    caption: '成绩从高到低。',
    sql: 'SELECT * FROM students\nORDER BY score DESC;',
    marks: ['ORDER BY score DESC'],
    duration: 3600,
  },
  {
    title: '③ 按多个列排序',
    caption: 'ORDER BY class, score DESC：先按班级排出先后，同一班内再按成绩从高到低。',
    sql: 'SELECT * FROM students\nORDER BY class, score DESC;',
    marks: ['ORDER BY class, score DESC'],
    duration: 4200,
  },
]

const DOT = { accent: 'bg-accent', good: 'bg-good', warn: 'bg-warn' }

function Scene({ step }: { step: number }) {
  const cols: Column[] = studentCols.map((c) => {
    if (step === 0) return c
    if (c.key === 'score') return { ...c, tone: 'key' }
    if (c.key === 'class' && step === 3) return { ...c, tone: 'key' }
    return c
  })

  return (
    <Stage designWidth={340}>
      <div style={{ width: 288 }}>
        <TableLabel name="students" />
        <TableView
          columns={cols}
          rows={students}
          rowY={(row) => rank[step].get(row.id)! * ROW_H}
          renderCell={(row, col) => {
            if (col.key === 'score') {
              return (
                <div className="relative flex h-6 w-full items-center">
                  <motion.div
                    className="absolute inset-y-0.5 left-0 rounded-sm bg-accent/25"
                    initial={false}
                    animate={{ width: `${row.score}%` }}
                    transition={SPRING}
                  />
                  <span className="relative">{row.score}</span>
                </div>
              )
            }
            if (col.key === 'class' && step === 3) {
              return (
                <span className="flex items-center gap-1.5">
                  <span className={cn('size-1.5 rounded-full', DOT[CLASS_TONE[row.class]])} />
                  {row.class}
                </span>
              )
            }
            return cellValue(row, col)
          }}
        />
      </div>
    </Stage>
  )
}

export function OrderByDemo() {
  return (
    <DemoFrame title="ORDER BY · 排序" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

