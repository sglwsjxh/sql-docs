// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, RowBadge, TableLabel, Toast, ToastSlot } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { HEAD_H, ROW_H, TableView, type Column, type RowTone } from '@/components/demo/TableView'
import { CLASS_TONE, studentCols, students, type Student } from '@/data/sample'
import { cn } from '@/utils/cn'

type Group = { name: string; tone: 'accent' | 'good' | 'warn'; rows: Student[] }

const groups: Group[] = ['一班', '二班', '三班'].map((name) => ({
  name,
  tone: CLASS_TONE[name],
  rows: students.filter((s) => s.class === name),
}))

const GAP = 20
const LABEL_H = 32
const groupTop = (g: number) =>
  groups.slice(0, g).reduce((y, grp) => y + grp.rows.length * ROW_H + GAP, 0)
const GROUPED_H = groupTop(groups.length) - GAP

const pos = new Map<number, { g: number; i: number }>()
groups.forEach((grp, g) => grp.rows.forEach((s, i) => pos.set(s.id, { g, i })))

const stats = groups.map((grp) => ({
  count: grp.rows.length,
  avg: (grp.rows.reduce((a, s) => a + s.score, 0) / grp.rows.length).toFixed(1),
}))

const SQL = `SELECT class, COUNT(*) AS 人数, AVG(score) AS 平均分
FROM students
GROUP BY class;`

const SQL_HAVING = `SELECT class, COUNT(*) AS 人数, AVG(score) AS 平均分
FROM students
GROUP BY class
HAVING COUNT(*) > 1;`

const steps: DemoStep[] = [
  {
    title: '想做个统计',
    caption: '每个班有多少人？平均分是多少？',
    sql: SQL,
    typed: true,
    duration: 4200,
  },
  {
    title: '① GROUP BY：分组',
    caption: '把 class 相同的行归到一起，分成 3 组，同班的行挨着放。',
    marks: ['GROUP BY class'],
    duration: 3800,
  },
  {
    title: '② COUNT(*)：每组数行数',
    caption: '每一组折叠成一行，COUNT(*) 数出这一组有几行 → 人数。',
    marks: ['COUNT(*) AS 人数'],
    duration: 3800,
  },
  {
    title: '③ AVG(score)：每组算平均',
    caption: 'AVG(score) 对组内的 score 求平均 → 平均分。',
    marks: ['AVG(score) AS 平均分'],
    duration: 3800,
  },
  {
    title: '④ HAVING：筛选分组',
    caption: 'HAVING COUNT(*) > 1：只留下人数大于 1 的组，三班（1 人）被过滤掉。WHERE 筛的是分组前的行，HAVING 筛的是分组后的组。',
    sql: SQL_HAVING,
    marks: ['HAVING COUNT(*) > 1'],
    duration: 4600,
  },
]

const ROW_TONE: Record<'accent' | 'good' | 'warn', RowTone> = {
  accent: 'match',
  good: 'new',
  warn: 'changed',
}

const BOX = {
  accent: 'border-accent/40 bg-accent/[0.05]',
  good: 'border-good/40 bg-good/[0.05]',
  warn: 'border-warn/40 bg-warn/[0.05]',
}

function Scene({ step }: { step: number }) {
  const folded = step >= 2
  const cols: Column[] = [
    { ...studentCols[0], hidden: folded },
    { ...studentCols[1], hidden: folded },
    {
      ...studentCols[2],
      type: folded ? 'GROUP BY' : 'VARCHAR',
      tone: step === 1 ? 'key' : undefined,
    },
    { ...studentCols[3], hidden: folded },
    { key: 'count', name: '人数', type: 'COUNT(*)', width: 80, hidden: step < 2, tone: step === 2 ? 'new' : undefined },
    { key: 'avg', name: '平均分', type: 'AVG(score)', width: 96, hidden: step < 3, tone: step === 3 ? 'new' : undefined },
  ]
  const bodyHeight = step === 0 ? students.length * ROW_H : step === 1 ? GROUPED_H : groups.length * ROW_H

  return (
    <Stage designWidth={340}>
      <div className="relative" style={{ width: 288 }}>
        <TableLabel name={folded ? '统计结果' : 'students'} />

        {/* 分组框 */}
        <AnimatePresence>
          {step === 1 &&
            groups.map((grp, g) => (
              <motion.div
                key={grp.name}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: g * 0.12, duration: 0.3 }}
                className={cn('pointer-events-none absolute z-10 -left-1.5 rounded-md border', BOX[grp.tone])}
                style={{ top: LABEL_H + HEAD_H + groupTop(g), width: 288 + 12, height: grp.rows.length * ROW_H }}
              />
            ))}
        </AnimatePresence>

        <TableView
          columns={cols}
          rows={students}
          bodyHeight={bodyHeight}
          rowY={(row, i) => {
            const p = pos.get(row.id)!
            if (folded) return p.g * ROW_H
            if (step === 1) return groupTop(p.g) + p.i * ROW_H
            return i * ROW_H
          }}
          rowTone={(row) => {
            const p = pos.get(row.id)!
            if (step === 1) return ROW_TONE[groups[p.g].tone]
            if (folded) {
              if (p.i !== 0) return 'gone'
              return step === 4 && p.g === 2 ? 'dim' : 'default'
            }
            return 'default'
          }}
          rowDelay={(row) => {
            if (step !== 2) return 0
            return pos.get(row.id)!.i === 0 ? 0 : 0.4
          }}
          renderCell={(row, col) => {
            const p = pos.get(row.id)!
            if (col.key === 'count') return p.i === 0 ? stats[p.g].count : null
            if (col.key === 'avg') return p.i === 0 ? stats[p.g].avg : null
            return cellValue(row, col)
          }}
          rowBadge={(row) => {
            const p = pos.get(row.id)!
            return step === 4 && p.i === 0 && p.g === 2 ? (
              <RowBadge key="x" tone="bad">
                人数 ≤ 1
              </RowBadge>
            ) : null
          }}
        />
      </div>

      <ToastSlot>
        {step === 2 && <Toast key="a" kind="info">每组折叠成 1 行</Toast>}
        {step === 3 && <Toast key="b" kind="ok">✓ 3 个组：人数 + 平均分</Toast>}
        {step === 4 && <Toast key="c" kind="ok">✓ 留下 2 个组</Toast>}
      </ToastSlot>
    </Stage>
  )
}

export function GroupByDemo() {
  return (
    <DemoFrame title="GROUP BY · 分组统计" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

