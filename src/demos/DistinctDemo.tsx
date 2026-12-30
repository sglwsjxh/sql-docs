// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, TableLabel, Ticker } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { SPRING, TableView, type Column } from '@/components/demo/TableView'
import { CLASS_TONE, studentCols, students } from '@/data/sample'
import { useMediaQuery } from '@/lib/hooks'
import { cn } from '@/utils/cn'

const SQL_A = 'SELECT class FROM students;'
const SQL_B = 'SELECT DISTINCT class FROM students;'

const steps: DemoStep[] = [
  {
    title: '先不用 DISTINCT',
    caption: '把 class 这一列取出来：一共 6 个值。一班出现了 3 次，二班 2 次。',
    sql: SQL_A,
    typed: true,
    duration: 3800,
  },
  {
    title: '加上 DISTINCT：去重',
    caption: '相同的值合并成一个：一班 3 个 → 1 个，二班 2 个 → 1 个。',
    sql: SQL_B,
    marks: ['DISTINCT'],
    duration: 3800,
  },
  {
    title: '结果',
    caption: '只剩 3 行：一班、二班、三班。DISTINCT 去掉的是“完全相同的行”。',
    sql: SQL_B,
    marks: ['DISTINCT'],
    tone: 'ok',
    duration: 3800,
  },
]

const PITCH = 36
const firstIndex = (cls: string) => students.findIndex((s) => s.class === cls)

const CHIP = {
  accent: 'border-accent/45 bg-accent/12 text-accent',
  good: 'border-good/45 bg-good/12 text-good',
  warn: 'border-warn/45 bg-warn/12 text-warn',
}

function Scene({ step }: { step: number }) {
  const wide = useMediaQuery('(min-width: 640px)')
  const cols: Column[] = studentCols.map((c) =>
    c.key === 'class' ? { ...c, tone: 'key' } : { ...c, tone: 'dim' },
  )

  return (
    <Stage designWidth={wide ? 456 : 340}>
      <div className={cn('flex', wide ? 'flex-row items-start gap-12' : 'flex-col items-start')}>
        <div style={{ width: 288 }}>
          <TableLabel name="students" />
          <TableView
            columns={cols}
            rows={students}
            renderCell={(row, col) =>
              col.key === 'class' ? cellValue(row, col) : <span className="opacity-35">{cellValue(row, col)}</span>
            }
          />
        </div>

        {/* 结果列 */}
        <div className={cn('w-28', !wide && 'mt-6')}>
          <div className="mb-2 flex h-6 items-center gap-1.5">
            <span className="font-mono text-[13px] font-medium text-fg">class</span>
            <span className="rounded border border-line-2 bg-ink-800 px-1.5 py-0.5 text-[10px] leading-none text-fg-2">
              结果
            </span>
          </div>
          <div className="relative" style={{ height: students.length * PITCH }}>
            <AnimatePresence>
              {students
                .filter((s, i) => step < 2 || i === firstIndex(s.class))
                .map((s) => {
                  const idx = students.indexOf(s)
                  const first = firstIndex(s.class)
                  const merged = step >= 1 && idx !== first
                  const y = step === 0 ? idx * PITCH : first * PITCH
                  return (
                    <motion.div
                      key={s.id}
                      initial={{ opacity: 0, y: y - 12 }}
                      animate={{ opacity: merged ? 0 : 1, y, scale: merged ? 0.9 : 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ ...SPRING, opacity: { duration: 0.3, delay: merged ? 0.6 : 0 } }}
                      className={cn(
                        'absolute top-0 left-0 flex h-[30px] w-full items-center justify-center rounded-md border text-[14px] font-medium',
                        CHIP[CLASS_TONE[s.class]],
                        step === 2 && 'ring-1 ring-current',
                      )}
                    >
                      {s.class}
                    </motion.div>
                  )
                })}
            </AnimatePresence>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-fg-3">
            共 <Ticker value={step === 0 ? 6 : 3} className="font-mono text-fg" /> 行
          </div>
        </div>
      </div>
    </Stage>
  )
}

export function DistinctDemo() {
  return (
    <DemoFrame title="DISTINCT · 去重" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

