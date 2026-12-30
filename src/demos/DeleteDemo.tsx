// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { RowBadge, TableLabel, Toast, ToastSlot } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { ROW_H, TableView } from '@/components/demo/TableView'
import { studentCols, students, type Student } from '@/data/sample'

const steps: DemoStep[] = [
  {
    title: '写一条 DELETE',
    caption: '删除成绩不及格（低于 70 分）的学生。',
    sql: 'DELETE FROM students WHERE score < 70;',
    typed: true,
    duration: 3600,
  },
  {
    title: '① WHERE 圈定要删的行',
    caption: '符合条件的只有王一（67 分）。',
    marks: ['WHERE score < 70'],
  },
  {
    title: '② 删掉，下面的行补上来',
    caption: '这一行被删除，下面空出来的位置由后面的行顶上。',
    marks: ['WHERE score < 70'],
    tone: 'ok',
    duration: 3400,
  },
  {
    title: '⚠ 如果漏写 WHERE',
    caption: 'DELETE FROM students; —— 没有 WHERE，删的是全表所有行。注意：表还在，只是空了。',
    sql: 'DELETE FROM students;',
    tone: 'bad',
    duration: 3800,
  },
  {
    title: 'DELETE 只删数据',
    caption: '表结构完好无损。想连表一起删，那是 DROP TABLE 的事。',
    sql: 'DELETE FROM students WHERE score < 70;',
    duration: 3600,
  },
]

function rowsFor(step: number): Student[] {
  if (step === 3) return []
  if (step === 2) return students.filter((s) => s.score >= 70)
  return students
}

function Scene({ step }: { step: number }) {
  return (
    <Stage designWidth={340}>
      <div style={{ width: 288 }}>
        <TableLabel name="students" />
        <TableView
          columns={studentCols}
          rows={rowsFor(step)}
          bodyHeight={6 * ROW_H}
          rowTone={(row) => (step === 1 && row.id === 5 ? 'removed' : 'default')}
          rowBadge={(row) =>
            step === 1 && row.id === 5 ? (
              <RowBadge key="x" tone="bad">
                不及格
              </RowBadge>
            ) : null
          }
          exitDelay={(_, i) => (step === 3 ? i * 0.09 : 0)}
          empty={
            <div className="absolute inset-0 grid place-items-center text-[13px] text-fg-3">
              （空表：0 行数据）
            </div>
          }
        />
      </div>

      <ToastSlot>
        {step === 2 && <Toast key="ok" kind="ok">✓ 删除了 1 行，剩 5 行</Toast>}
        {step === 3 && <Toast key="bad" kind="bad">⚠ 表还在，但 0 行数据</Toast>}
        {step === 4 && <Toast key="info" kind="info">表结构完好，只是数据没了</Toast>}
      </ToastSlot>
    </Stage>
  )
}

export function DeleteDemo() {
  return (
    <DemoFrame title="DELETE · 删除" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

