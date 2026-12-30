// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, RowBadge, TableLabel, Ticker, Toast, ToastSlot } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { TableView } from '@/components/demo/TableView'
import { studentCols, students, type Student } from '@/data/sample'

const SQL = `UPDATE students
SET score = score + 5
WHERE class = '一班';`

const steps: DemoStep[] = [
  {
    title: '写一条 UPDATE',
    caption: '把一班学生的成绩都加 5 分。',
    sql: SQL,
    typed: true,
    duration: 3600,
  },
  {
    title: '① WHERE 先圈定范围',
    caption: '先找出 class = ‘一班’ 的行：林晓、陈默、赵宁，共 3 行。',
    marks: ["WHERE class = '一班'"],
  },
  {
    title: '② SET 修改圈中的行',
    caption: '只改这 3 行的 score：88 → 93，92 → 97，85 → 90。其他行不动。',
    marks: ['SET score = score + 5'],
    duration: 3400,
    tone: 'ok',
  },
  {
    title: '⚠ 如果漏写 WHERE',
    caption: 'UPDATE students SET score = 0; —— 没有 WHERE，范围就是全表：6 行的成绩全被清零。',
    sql: 'UPDATE students SET score = 0;',
    marks: ['SET score = 0'],
    tone: 'bad',
    duration: 3800,
  },
  {
    title: '养成习惯：先查后改',
    caption: 'UPDATE 之前，先用同样的 WHERE 跑一遍 SELECT，看清楚要改的正是这几行，再换成 UPDATE。',
    sql: "SELECT * FROM students WHERE class = '一班';",
    marks: ["WHERE class = '一班'"],
    duration: 3800,
  },
]

function scoreOf(s: Student, step: number) {
  if (step === 3) return 0
  if (step === 2 && s.class === '一班') return s.score + 5
  return s.score
}

function Scene({ step }: { step: number }) {
  return (
    <Stage designWidth={340}>
      <div style={{ width: 288 }}>
        <TableLabel name="students" />
        <TableView
          columns={studentCols}
          rows={students}
          rowTone={(row) => {
            if (step === 1 || step === 4) return row.class === '一班' ? 'match' : 'default'
            if (step === 2) return row.class === '一班' ? 'changed' : 'default'
            if (step === 3) return 'removed'
            return 'default'
          }}
          renderCell={(row, col) =>
            col.key === 'score' ? <Ticker value={scoreOf(row, step)} /> : cellValue(row, col)
          }
          rowBadge={(row, i) =>
            step === 2 && row.class === '一班' ? (
              <RowBadge key="p" tone="warn" delay={i * 0.12}>
                +5
              </RowBadge>
            ) : null
          }
        />
      </div>

      <ToastSlot>
        {step === 2 && <Toast key="ok" kind="ok">✓ 3 行被更新</Toast>}
        {step === 3 && <Toast key="bad" kind="bad">⚠ 全表 6 行都被改了</Toast>}
        {step === 4 && <Toast key="info" kind="info">先 SELECT 确认，再 UPDATE</Toast>}
      </ToastSlot>
    </Stage>
  )
}

export function UpdateDemo() {
  return (
    <DemoFrame title="UPDATE · 更新" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

