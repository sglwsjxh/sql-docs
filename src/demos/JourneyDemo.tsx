// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { RowBadge, Toast, ToastSlot } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { HEAD_H, ROW_H, SPRING, TableView, type Column } from '@/components/demo/TableView'
import { studentCols, students } from '@/data/sample'

const SQL = `SELECT name, score
FROM students
WHERE score >= 80;`

const steps: DemoStep[] = [
  {
    title: '写一条 SQL',
    caption: '想查：成绩在 80 分以上的学生，只要姓名和成绩。',
    sql: SQL,
    typed: true,
    duration: 3400,
  },
  {
    title: '① FROM：先找到表',
    caption: '数据库先定位到 students 这张表。',
    marks: ['FROM students'],
  },
  {
    title: '② WHERE：逐行判断',
    caption: '从上到下逐行检查 score >= 80，不满足的行被过滤掉。',
    marks: ['WHERE score >= 80'],
    duration: 3600,
  },
  {
    title: '③ SELECT：挑出列',
    caption: '只保留 name 和 score 两列，其余的列不要。',
    marks: ['SELECT name, score'],
  },
  {
    title: '得到结果',
    caption: '结果是 4 行、2 列。注意：查询只是“读”，原表一点没变。',
    duration: 3800,
    tone: 'ok',
  },
]

function Scene({ step }: { step: number }) {
  const narrow = step >= 3
  const cols: Column[] = studentCols.map((c) => ({
    ...c,
    hidden: narrow && c.key !== 'name' && c.key !== 'score',
  }))
  const visibleW = narrow ? 160 : 288
  // 最后一步：结果里只剩满足条件的行
  const rows = step === 4 ? students.filter((s) => s.score >= 80) : students

  return (
    <Stage designWidth={340}>
      <div className="relative" style={{ width: 288 }}>
        <motion.div animate={{ x: (288 - visibleW) / 2 }} transition={SPRING}>
          <TableView
            columns={cols}
            rows={rows}
            rowTone={(r) => {
              if (step < 2) return 'default'
              if (r.score >= 80) return step === 4 ? 'match' : 'default'
              return 'dim'
            }}
            rowDelay={(_, i) => (step === 2 ? i * 0.25 + 0.1 : 0)}
            rowBadge={(r, i) =>
              step === 2 ? (
                r.score >= 80 ? (
                  <RowBadge key="y" tone="good" delay={i * 0.25 + 0.15}>
                    <Check className="size-3" />
                  </RowBadge>
                ) : (
                  <RowBadge key="n" tone="bad" delay={i * 0.25 + 0.15}>
                    <X className="size-3" />
                  </RowBadge>
                )
              ) : null
            }
          />
        </motion.div>

        {/* 扫描线 */}
        {step === 2 && (
          <motion.div
            key="scan"
            className="pointer-events-none absolute left-0 h-[2px] w-[288px] rounded-full bg-accent shadow-[0_0_14px_3px_rgba(124,156,255,.55)]"
            style={{ top: HEAD_H }}
            initial={{ y: 0, opacity: 1 }}
            animate={{ y: students.length * ROW_H, opacity: [1, 1, 0] }}
            transition={{ duration: students.length * 0.25 + 0.2, ease: 'linear' }}
          />
        )}
      </div>

      <ToastSlot>
        {step === 4 && (
          <Toast key="res" kind="ok">
            ✓ 返回 4 行 × 2 列
          </Toast>
        )}
      </ToastSlot>
    </Stage>
  )
}

export function JourneyDemo() {
  return (
    <DemoFrame title="SELECT · 一条 SQL 的旅程" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

