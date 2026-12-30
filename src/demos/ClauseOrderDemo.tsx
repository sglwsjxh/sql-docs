// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { Stage } from '@/components/demo/Stage'
import { SPRING } from '@/components/demo/TableView'
import { cn } from '@/utils/cn'

const WRITTEN = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT']
const EXEC = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT']

const CHIP_W = 80
const PITCH_X = 84
const PITCH_Y = 48
const slot = (i: number) => ({ x: (i % 4) * PITCH_X, y: Math.floor(i / 4) * PITCH_Y })

const steps: DemoStep[] = [
  {
    title: '书写顺序',
    caption: '我们写 SQL 的习惯顺序：SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT。',
    sql: `SELECT class, COUNT(*) AS 人数
FROM students
WHERE score >= 60
GROUP BY class
HAVING COUNT(*) > 1
ORDER BY 人数 DESC
LIMIT 2;`,
    typed: true,
    duration: 4600,
  },
  {
    title: '执行顺序',
    caption: '数据库真正执行的顺序不一样：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT。',
    duration: 4600,
  },
  {
    title: '一个有用的推论',
    caption: 'WHERE 在 SELECT 之前执行，所以 WHERE 里不能用 SELECT 刚起的别名；ORDER BY 在 SELECT 之后，可以用别名。',
    sql: `SELECT class, COUNT(*) AS 人数
FROM students
GROUP BY class
ORDER BY 人数 DESC;`,
    marks: ['ORDER BY 人数 DESC'],
    duration: 4600,
  },
]

function Scene({ step }: { step: number }) {
  const tab = (on: boolean) =>
    cn(
      'rounded border px-1.5 py-0.5 text-[11px] transition-colors',
      on ? 'border-accent/45 bg-accent/12 text-accent' : 'border-line bg-ink-800 text-fg-3',
    )

  return (
    <Stage designWidth={340}>
      <div className="mb-4 flex items-center gap-2">
        <span className={tab(step === 0)}>书写顺序</span>
        <ArrowRight className="size-3 text-fg-3" />
        <span className={tab(step >= 1)}>执行顺序</span>
      </div>
      <div className="relative" style={{ height: 2 * PITCH_Y - 10 }}>
        {WRITTEN.map((name) => {
          const idx = step === 0 ? WRITTEN.indexOf(name) : EXEC.indexOf(name)
          return (
            <motion.div
              key={name}
              initial={false}
              animate={slot(idx)}
              transition={SPRING}
              className="absolute top-0 left-0 flex h-[38px] items-center justify-center gap-1 rounded-lg border border-line-2 bg-ink-800 font-mono text-[11px] font-medium whitespace-nowrap text-fg"
              style={{ width: CHIP_W }}
            >
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-accent/20 text-[10px] text-accent">
                {idx + 1}
              </span>
              {name}
            </motion.div>
          )
        })}
      </div>
    </Stage>
  )
}

export function ClauseOrderDemo() {
  return (
    <DemoFrame title="书写顺序 ≠ 执行顺序" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

