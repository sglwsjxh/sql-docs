// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { motion } from 'framer-motion'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { TableLabel } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { TableView, type Column } from '@/components/demo/TableView'
import { studentCols } from '@/data/sample'

const SQL = `CREATE TABLE students (
  id     INT         PRIMARY KEY,
  name   VARCHAR(20) NOT NULL,
  class  VARCHAR(10),
  score  INT
);`

const steps: DemoStep[] = [
  {
    title: '写一条 CREATE TABLE',
    caption: '要建一张学生表：学号、姓名、班级、成绩。',
    sql: SQL,
    typed: true,
    duration: 3800,
  },
  {
    title: '① 表名',
    caption: 'CREATE TABLE 后面跟表名：students。',
    marks: ['students'],
  },
  {
    title: '② 列名 + 数据类型',
    caption: '括号里一行一个列。INT 存整数，VARCHAR(n) 存最多 n 个字符的文本。',
    marks: ['id     INT', 'name   VARCHAR(20)', 'class  VARCHAR(10)', 'score  INT'],
    duration: 3400,
  },
  {
    title: '③ 约束',
    caption: 'PRIMARY KEY（主键）：值唯一、不能为空，用来区分每一行。NOT NULL：这一列必须有值。',
    marks: ['PRIMARY KEY', 'NOT NULL'],
    duration: 3600,
  },
  {
    title: '表建好了',
    caption: '注意：CREATE 只定义结构，此时表里还没有任何数据。',
    tone: 'ok',
    duration: 3400,
  },
]

function Scene({ step }: { step: number }) {
  if (step === 0) {
    return (
      <Stage designWidth={340}>
        <div className="grid h-[208px] w-[300px] place-items-center rounded-lg border border-dashed border-line-2 text-[13px] text-fg-3">
          students 表还不存在
        </div>
      </Stage>
    )
  }

  const shown = step >= 2
  const cols: Column[] = studentCols.map((c) => {
    // 主键列要放下钥匙图标，窄一点
    const col = c.key === 'id' ? { ...c, width: 60 } : c
    if (step < 3) return { ...col, hidden: !shown }
    if (c.key === 'id') return { ...col, hidden: !shown, pk: true, badge: '主键', tone: 'key' }
    if (c.key === 'name') return { ...col, hidden: !shown, badge: '非空', tone: 'key' }
    return { ...col, hidden: !shown }
  })

  return (
    <Stage designWidth={340}>
      <div style={{ width: 300 }}>
        <TableLabel name="students" />
        <TableView
          columns={cols}
          rows={[]}
          minWidth={300}
          bodyHeight={132}
          colDelay={(_, i) => (step === 2 ? i * 0.32 : 0)}
          empty={
            <motion.div
              key={step === 4 ? 'done' : 'idle'}
              initial={{ opacity: 0.3 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 grid place-items-center text-[13px] text-fg-3"
            >
              （空表：0 行数据）
            </motion.div>
          }
        />
      </div>
    </Stage>
  )
}

export function CreateTableDemo() {
  return (
    <DemoFrame title="CREATE TABLE · 建表" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

