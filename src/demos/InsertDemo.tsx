// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, Pop, RowBadge, TableLabel, Toast, ToastSlot } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { TableView, type Column } from '@/components/demo/TableView'
import { studentCols, students, type Student } from '@/data/sample'

const SQL1 = `INSERT INTO students (id, name, class, score)
VALUES (7, '白露', '三班', 90);`

const SQL2 = `INSERT INTO students VALUES
  (8, '许安', '二班', 73),
  (9, '沈星', '一班', 84);`

const newStudents: Student[] = [
  { id: 7, name: '白露', class: '三班', score: 90 },
  { id: 8, name: '许安', class: '二班', score: 73 },
  { id: 9, name: '沈星', class: '一班', score: 84 },
]

const steps: DemoStep[] = [
  {
    title: '写一条 INSERT',
    caption: '要新增一名学生：白露，三班，90 分。',
    sql: SQL1,
    typed: true,
    duration: 3600,
  },
  {
    title: '① 指定表和列',
    caption: 'INSERT INTO 后面写表名，再列出要填的列：id、name、class、score。',
    marks: ['INSERT INTO students (id, name, class, score)'],
  },
  {
    title: '② 值按顺序填入',
    caption: "VALUES 里的值和上面的列一一对应：7 → id，'白露' → name，'三班' → class，90 → score。",
    marks: ["VALUES (7, '白露', '三班', 90)"],
    duration: 3600,
  },
  {
    title: '③ 插入完成',
    caption: '表里多了 1 行，现在是 7 行。',
    marks: ["VALUES (7, '白露', '三班', 90)"],
    tone: 'ok',
  },
  {
    title: '一次插入多行',
    caption: '一条 INSERT 可以插入多行，用逗号隔开。不写列名时，值的顺序必须和表结构完全一致。',
    sql: SQL2,
    duration: 3600,
  },
]

function rowsFor(step: number): Student[] {
  if (step < 2) return students
  if (step < 4) return [...students, newStudents[0]]
  return [...students, ...newStudents]
}

function Scene({ step }: { step: number }) {
  const cols: Column[] = studentCols.map((c) => (step === 1 ? { ...c, tone: 'new' } : c))

  return (
    <Stage designWidth={340}>
      <div style={{ width: 288 }}>
        <TableLabel name="students" />
        <TableView
          columns={cols}
          rows={rowsFor(step)}
          rowTone={(row) => {
            if (step === 2 || step === 3) return row.id === 7 ? 'new' : 'default'
            if (step === 4) return row.id >= 8 ? 'new' : 'default'
            return 'default'
          }}
          renderCell={(row, col, i) => {
            const single = step === 2 && row.id === 7
            const batch = step === 4 && row.id >= 8
            if (single || batch) {
              const delay = single ? i * 0.28 : (row.id - 8) * 0.35
              return (
                <Pop key={`${step}-${row.id}-${col.key}`} delay={delay}>
                  {String((row as Record<string, unknown>)[col.key])}
                </Pop>
              )
            }
            return cellValue(row, col)
          }}
          rowBadge={(row) => {
            if (step === 3 && row.id === 7) return <RowBadge key="a" tone="good">+1 行</RowBadge>
            if (step === 4 && row.id >= 8) return <RowBadge key="b" tone="good" delay={(row.id - 8) * 0.35}>+1 行</RowBadge>
            return null
          }}
        />
      </div>

      <ToastSlot>
        {step === 3 && <Toast key="ok" kind="ok">✓ 新增 1 行，共 7 行</Toast>}
        {step === 4 && <Toast key="ok2" kind="ok">✓ 再新增 2 行，共 9 行</Toast>}
      </ToastSlot>
    </Stage>
  )
}

export function InsertDemo() {
  return (
    <DemoFrame title="INSERT INTO · 插入" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

