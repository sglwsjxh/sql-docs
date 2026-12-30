// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { Eye } from 'lucide-react'
import { SqlCode } from '@/components/SqlCode'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, TableLabel, Ticker, Toast } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { HEAD_H, ROW_H, SPRING, TableView, type Column } from '@/components/demo/TableView'
import { studentCols, students, type Student } from '@/data/sample'
import { useMediaQuery } from '@/lib/hooks'

const LABEL_H = 32
const BASE_W = 288
const VIEW_ROW_H = 32
const VIEW_SQL = 'SELECT name, score\nFROM students\nWHERE score >= 80;'

const newStudent: Student = { id: 7, name: '白露', class: '三班', score: 95 }

const baseRows = (step: number) => (step >= 4 ? [...students, newStudent] : students)
const scoreOf = (s: Student, step: number) => (step >= 5 && s.name === '陈默' ? 100 : s.score)
const viewRows = (step: number) => baseRows(step).filter((s) => s.score >= 80)

const baseH = (step: number) => HEAD_H + baseRows(step).length * ROW_H

const steps: DemoStep[] = [
  {
    title: '先看一张真实的表',
    caption: 'students 是真实存在的表：结构和数据都实实在在存在磁盘上。',
    sql: 'SELECT * FROM students;',
    typed: true,
    duration: 3600,
  },
  {
    title: '① CREATE VIEW：把 SELECT 存起来',
    caption: '给这条 SELECT 起个名字叫 good_students。视图只保存这条定义，不保存数据。',
    sql: `CREATE VIEW good_students AS\n${VIEW_SQL}`,
    marks: ['CREATE VIEW good_students'],
    duration: 4000,
  },
  {
    title: '② 一扇窗',
    caption: '视图就像贴在基表上的一扇窗：只露出 name、score 两列，以及 80 分以上的行。',
    marks: ['SELECT name, score'],
    duration: 3800,
  },
  {
    title: '③ 查视图',
    caption: 'SELECT * FROM good_students; —— 数据库现去基表里查，所以看到的永远是最新的数据。',
    sql: 'SELECT * FROM good_students;',
    duration: 4200,
  },
  {
    title: '④ 基表变了，视图跟着变',
    caption: "往 students 插入白露（95 分），视图里自动就出现了她。",
    sql: "INSERT INTO students VALUES (7, '白露', '三班', 95);",
    tone: 'ok',
    duration: 4200,
  },
  {
    title: '⑤ 改视图 = 改基表',
    caption: '简单视图可以更新：把视图里陈默的成绩改成 100，实际改的是 students 表。',
    sql: "UPDATE good_students SET score = 100 WHERE name = '陈默';",
    duration: 4200,
  },
  {
    title: '⑥ DROP VIEW：只删视图',
    caption: 'DROP VIEW good_students; —— 视图没了，基表的数据一点没少。',
    sql: 'DROP VIEW good_students;',
    tone: 'ok',
    duration: 4200,
  },
]

function Scene({ step }: { step: number }) {
  const wide = useMediaQuery('(min-width: 720px)')
  const designWidth = wide ? 560 : 340
  const rows = viewRows(step)
  const shown = step >= 3
  // 还没查视图时，卡片里只放一行“只有定义”的说明
  const bodyH = shown ? rows.length * VIEW_ROW_H : 28
  const cardH = 132 + bodyH
  // 窄屏：视图卡片排在基表下方，基表变高时卡片跟着下移
  const card = wide
    ? { x: 372, y: LABEL_H, w: 188 }
    : { x: 0, y: LABEL_H + baseH(step) + 34, w: BASE_W }
  // 取景框：先盖住基表的 name ~ score 三列，再飞到右边变成视图卡片
  const frame =
    step < 2
      ? { x: 48, y: LABEL_H, width: 240, height: baseH(0) }
      : { x: card.x, y: card.y, width: card.w, height: cardH }
  const height = wide ? LABEL_H + baseH(step) : card.y + cardH
  const picking = step === 1 || step === 2

  const cols: Column[] = studentCols.map((c) => {
    if (!picking) return c
    if (c.key === 'class') return { ...c, tone: 'dim' }
    return step === 1 && (c.key === 'name' || c.key === 'score') ? { ...c, tone: 'key' } : c
  })

  return (
    <Stage designWidth={designWidth}>
      <div className="relative pb-12" style={{ width: designWidth, minHeight: height }}>
        {/* 基表 */}
        <div style={{ width: BASE_W }}>
          <TableLabel name="students" tag="基表" />
          <TableView
            columns={cols}
            rows={baseRows(step)}
            rowTone={(row) => {
              if (step === 1 || step === 2) return row.score >= 80 ? 'default' : 'dim'
              if (step === 3) return row.score >= 80 ? 'match' : 'default'
              if (step === 4 && row.id === 7) return 'new'
              return 'default'
            }}
            renderCell={(row, col) => {
              if (col.key === 'score') return <Ticker value={scoreOf(row, step)} />
              if (picking && col.key === 'class') {
                return <span className="opacity-35">{cellValue(row, col)}</span>
              }
              return cellValue(row, col)
            }}
            cellTone={(row, col) =>
              step === 5 && row.name === '陈默' && col.key === 'score' ? 'changed' : undefined
            }
          />
        </div>

        {/* 基表 → 视图 的连线（宽屏） */}
        {wide && step >= 2 && step < 6 && (
          <svg className="pointer-events-none absolute top-0 left-0" width={designWidth} height={height}>
            <motion.path
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              d={`M ${BASE_W} ${LABEL_H + baseH(0) / 2} C ${BASE_W + 42} ${LABEL_H + baseH(0) / 2}, ${BASE_W + 42} ${card.y + 60}, ${card.x} ${card.y + 60}`}
              fill="none"
              stroke="var(--color-view)"
              strokeOpacity={0.45}
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />
          </svg>
        )}

        {/* 取景框 → 视图卡片 */}
        <AnimatePresence>
          {step >= 1 && step < 6 && (
            <motion.div
              key="frame"
              initial={{ x: 48, y: LABEL_H, width: 240, height: baseH(0), opacity: 0, scale: 0.96 }}
              animate={{ ...frame, opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94, y: card.y + 12 }}
              transition={SPRING}
              className="absolute top-0 left-0 z-10 rounded-lg border-2 border-dashed border-view bg-view/[0.07]"
            >
              {step >= 2 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className="h-full p-2.5"
                >
                  <div className="mb-1.5 flex h-5 items-center gap-1.5">
                    <Eye className="size-3.5 text-view" />
                    <span className="font-mono text-[13px] font-medium text-fg">good_students</span>
                    <span className="ml-auto rounded border border-view/40 bg-view/10 px-1.5 py-0.5 text-[10px] leading-none text-view">
                      视图
                    </span>
                  </div>
                  <div className="h-[54px] overflow-hidden rounded bg-ink-950/60 px-2 py-1.5 font-mono text-[9.5px] leading-[1.45]">
                    <SqlCode code={VIEW_SQL} />
                  </div>
                  <div className="mt-2 overflow-hidden rounded border border-line bg-ink-900/90">
                    <div className="flex h-[26px] items-center border-b border-line bg-ink-800/90 font-mono text-[11px] text-fg">
                      <div className="w-1/2 px-2">name</div>
                      <div className="w-1/2 px-2">score</div>
                    </div>
                    <div className="relative" style={{ height: bodyH }}>
                      <AnimatePresence>
                        {shown &&
                          rows.map((s, i) => (
                            <motion.div
                              key={s.id}
                              initial={{ opacity: 0, x: -16 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ ...SPRING, delay: step === 3 ? 0.25 + i * 0.2 : step === 4 ? 0.6 : 0 }}
                              className="absolute left-0 flex h-8 w-full items-center border-b border-line/70 text-[13px] last:border-b-0"
                              style={{ top: i * VIEW_ROW_H }}
                            >
                              <div className="w-1/2 px-2">{s.name}</div>
                              <div className="w-1/2 px-2 font-mono tabular-nums">
                                <Ticker value={scoreOf(s, step)} />
                              </div>
                            </motion.div>
                          ))}
                      </AnimatePresence>
                      {!shown && (
                        <div className="absolute inset-0 grid place-items-center text-[11px] text-fg-3">
                          只有定义，没有数据
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute bottom-0 left-0 flex h-8 w-full items-center justify-center">
          <AnimatePresence mode="wait">
            {step === 3 && <Toast key="a" kind="info">视图里的数据 = 现查基表</Toast>}
            {step === 4 && <Toast key="b" kind="ok">✓ 基表新增 1 行，视图自动 +1</Toast>}
            {step === 5 && <Toast key="c" kind="warn">改视图，实际改的是基表</Toast>}
            {step === 6 && <Toast key="d" kind="ok">✓ 视图已删除，基表数据还在</Toast>}
          </AnimatePresence>
        </div>
      </div>
    </Stage>
  )
}

export function ViewDemo() {
  return (
    <DemoFrame title="视图 · 虚拟表" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

