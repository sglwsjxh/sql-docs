// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import type { Column } from '@/components/demo/TableView'

/** 示例表 students：后面所有动画都用它 */
export type Student = {
  id: number
  name: string
  class: string
  score: number
}

export const students: Student[] = [
  { id: 1, name: '林晓', class: '一班', score: 88 },
  { id: 2, name: '周宇', class: '二班', score: 76 },
  { id: 3, name: '陈默', class: '一班', score: 92 },
  { id: 4, name: '林夕', class: '二班', score: 81 },
  { id: 5, name: '王一', class: '三班', score: 67 },
  { id: 6, name: '赵宁', class: '一班', score: 85 },
]

export const studentCols: Column[] = [
  { key: 'id', name: 'id', type: 'INT', width: 48 },
  { key: 'name', name: 'name', type: 'VARCHAR', width: 80 },
  { key: 'class', name: 'class', type: 'VARCHAR', width: 80 },
  { key: 'score', name: 'score', type: 'INT', width: 80 },
]

/** 视图 good_students 用到的阈值 */
export const PASS_SCORE = 80

/** 班级 → 颜色（分组、去重时用来区分） */
export const CLASS_TONE: Record<string, 'accent' | 'good' | 'warn'> = {
  一班: 'accent',
  二班: 'good',
  三班: 'warn',
}

