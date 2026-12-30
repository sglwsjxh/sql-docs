// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { Shake, TableLabel, Toast, ToastSlot } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { TableView, type Column } from '@/components/demo/TableView'
import { useMediaQuery } from '@/lib/hooks'
import { cn } from '@/utils/cn'

const classRows = [
  { id: 1, name: '一班' },
  { id: 2, name: '二班' },
  { id: 3, name: '三班' },
]
const stuRows = [
  { id: 1, name: '林晓', class_id: 1 },
  { id: 2, name: '周宇', class_id: 2 },
  { id: 3, name: '陈默', class_id: 1 },
]
const classCols: Column[] = [
  { key: 'id', name: 'id', type: 'INT', width: 48, pk: true },
  { key: 'name', name: 'name', type: 'VARCHAR', width: 80 },
]
const stuCols: Column[] = [
  { key: 'id', name: 'id', type: 'INT', width: 48 },
  { key: 'name', name: 'name', type: 'VARCHAR', width: 80 },
  { key: 'class_id', name: 'class_id', type: 'INT', width: 100, fk: true },
]

const steps: DemoStep[] = [
  {
    title: '两张有关联的表',
    caption: 'classes 是主表（被引用）；students 是副表，它的 class_id 指向 classes.id（外键）。现在想删掉主表 classes。',
    sql: 'DROP TABLE classes;',
    duration: 3600,
  },
  {
    title: '① 直接删主表：失败',
    caption: '报错：students 的外键还引用着 classes，数据库拒绝删除。',
    marks: ['DROP TABLE classes'],
    tone: 'bad',
    duration: 3400,
  },
  {
    title: '② 先删副表',
    caption: '先 DROP TABLE students：引用它的外键没了。',
    sql: 'DROP TABLE students;',
    duration: 3200,
  },
  {
    title: '③ 再删主表：成功',
    caption: '这时再删 classes 就可以了。记住顺序：先副表，后主表。',
    sql: 'DROP TABLE classes;',
    tone: 'ok',
    duration: 3600,
  },
]

const vanish = {
  opacity: 0,
  scale: 0.88,
  filter: 'blur(6px)',
  transition: { duration: 0.45, ease: 'easeIn' as const },
}

function Scene({ step }: { step: number }) {
  const wide = useMediaQuery('(min-width: 640px)')

  return (
    <Stage designWidth={wide ? 448 : 340}>
      <div className={cn('flex', wide ? 'flex-row items-start' : 'flex-col items-center')}>
        <div style={{ width: 128 }}>
          <TableLabel name="classes" tag="主表" tone="warn" />
          <AnimatePresence>
            {step < 3 && (
              <motion.div key="classes" exit={vanish}>
                <Shake active={step === 1}>
                  <TableView
                    columns={classCols}
                    rows={classRows}
                    className={cn(step === 1 && 'border-bad/70')}
                  />
                </Shake>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div
          className={cn(
            'relative flex items-center justify-center',
            wide ? 'mt-[26px] h-[50px] w-20' : 'h-10 w-full',
          )}
        >
          <AnimatePresence>
            {step < 2 && (
              <motion.div key="fk" exit={{ opacity: 0 }} className="relative flex h-full w-full items-center justify-center">
                <div
                  className={cn(
                    wide ? 'h-[2px] w-full' : 'h-full w-[2px]',
                    step === 1 ? 'bg-bad' : 'bg-ddl/50',
                  )}
                />
                <span
                  className={cn(
                    'absolute rounded bg-ink-900 px-1 text-[10px] whitespace-nowrap',
                    step === 1 ? 'text-bad' : 'text-ddl',
                  )}
                >
                  外键引用
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ width: 228 }}>
          <TableLabel name="students" tag="副表" />
          <AnimatePresence>
            {step < 2 && (
              <motion.div key="students" exit={vanish}>
                <TableView columns={stuCols} rows={stuRows} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <ToastSlot>
        {step === 1 && <Toast key="err" kind="bad">✗ 拒绝删除：students.class_id 还引用着 classes</Toast>}
        {step === 3 && <Toast key="ok" kind="ok">✓ 两张表都已删除</Toast>}
      </ToastSlot>
    </Stage>
  )
}

export function DropTableDemo() {
  return (
    <DemoFrame title="DROP TABLE · 删表" steps={steps}>
      {(step) => <Scene step={step} />}
    </DemoFrame>
  )
}

