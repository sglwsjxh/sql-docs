// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { cellValue, TableLabel } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { TableView, type Column } from '@/components/demo/TableView'
import { studentCols, students } from '@/data/sample'

const steps: DemoStep[] = [
  {
    title: '原来的表',
    caption: 'students 表有 4 列：id、name、class、score。',
    sql: 'ALTER TABLE students ADD COLUMN age INT;',
  },
  {
    title: '① ADD COLUMN：加一列',
    caption: '新列 age 加在最后。已有的 6 行在这一列上都是 NULL（空值）。',
    marks: ['ADD COLUMN age INT'],
    duration: 3400,
  },
  {
    title: '② MODIFY COLUMN：改类型',
    caption: '把 score 从 INT（整数）改成 DEC(5,1)（最多 5 位数字，其中 1 位小数）。已有的数据还在。',
    sql: 'ALTER TABLE students MODIFY COLUMN score DEC(5,1);',
    marks: ['MODIFY COLUMN score DEC(5,1)'],
    duration: 3400,
  },
  {
    title: '③ DROP COLUMN：删一列',
    caption: '把 age 这一列删掉，这一列上的数据也一起没了。',
    sql: 'ALTER TABLE students DROP COLUMN age;',
    marks: ['DROP COLUMN age'],
  },
]

function Scene({ step }: { step: number }) {
  const cols: Column[] = [
    ...studentCols.map((c) =>
      c.key === 'score'
        ? { ...c, type: step >= 2 ? 'DEC(5,1)' : 'INT', tone: step === 2 ? ('changed' as const) : undefined }
        : c,
    ),
    {
      key: 'age',
      name: 'age',
      type: 'INT',
      width: 64,
      hidden: step >= 3,
      tone: step === 1 ? 'new' : undefined,
    },
  ]

  return (
    <Stage designWidth={360}>
      <div style={{ width: 352 }}>
        <TableLabel name="students" />
        <TableView
          columns={cols}
          rows={students}
          renderCell={(row, col) =>
            col.key === 'age' ? <span className="text-fg-3 italic">NULL</span> : cellValue(row, col)
          }
        />
      </div>
    </Stage>
  )
}

export function AlterTableDemo() {
  return (
    <DemoFrame title="ALTER TABLE · 改表结构" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

