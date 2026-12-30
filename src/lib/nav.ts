// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

export type Tone = 'base' | 'ddl' | 'dml' | 'dcl' | 'view' | 'kw'

export type NavItem = {
  /** 页面内的锚点 id（对应 DOM 的 sec-{id}） */
  id: string
  label: string
  /** 是否用等宽字体显示（命令名） */
  mono?: boolean
  /** 中文注释 */
  cn?: string
  /** 搜索关键词 */
  keywords?: string
}

export type NavGroup = {
  /** 路由段：空字符串表示首页 */
  page: string
  label: string
  desc: string
  tone: Tone
  items: NavItem[]
}

export const NAV: NavGroup[] = [
  {
    page: '',
    label: '开始',
    desc: '用动画看懂 SQL',
    tone: 'base',
    items: [
      { id: 'intro', label: 'SQL 是什么' },
      { id: 'sample', label: '示例表' },
      { id: 'categories', label: '四类语句' },
    ],
  },
  {
    page: 'ddl',
    label: 'DDL',
    desc: '数据定义 · 管结构',
    tone: 'ddl',
    items: [
      { id: 'create', label: 'CREATE', mono: true, cn: '创建', keywords: '建表 约束 主键 create table' },
      { id: 'alter', label: 'ALTER', mono: true, cn: '修改', keywords: '加列 改列 删列 alter table' },
      { id: 'drop', label: 'DROP', mono: true, cn: '删除', keywords: '删表 外键 主表 副表' },
    ],
  },
  {
    page: 'dml',
    label: 'DML',
    desc: '数据操作 · 管数据',
    tone: 'dml',
    items: [
      { id: 'select', label: 'SELECT', mono: true, cn: '查询', keywords: '查 where as like in between limit' },
      { id: 'insert', label: 'INSERT', mono: true, cn: '插入', keywords: '新增 添加 values' },
      { id: 'update', label: 'UPDATE', mono: true, cn: '更新', keywords: '修改 set' },
      { id: 'delete', label: 'DELETE', mono: true, cn: '删除', keywords: '删行 truncate' },
    ],
  },
  {
    page: 'keywords',
    label: '常用关键字',
    desc: '筛选 · 去重 · 分组 · 排序',
    tone: 'kw',
    items: [
      { id: 'where', label: 'WHERE', mono: true, cn: '筛选', keywords: '条件 and or like in between null' },
      { id: 'distinct', label: 'DISTINCT', mono: true, cn: '去重', keywords: '重复' },
      { id: 'order-by', label: 'ORDER BY', mono: true, cn: '排序', keywords: 'asc desc 升序 降序' },
      { id: 'group-by', label: 'GROUP BY', mono: true, cn: '分组', keywords: 'count avg sum max min having 聚合' },
      { id: 'order', label: '执行顺序', keywords: '书写顺序 执行顺序' },
    ],
  },
  {
    page: 'dcl',
    label: 'DCL',
    desc: '数据控制 · 管权限',
    tone: 'dcl',
    items: [
      { id: 'grant', label: 'GRANT', mono: true, cn: '授权', keywords: '权限 with grant option' },
      { id: 'revoke', label: 'REVOKE', mono: true, cn: '收回', keywords: '回收权限' },
      { id: 'cascade', label: 'CASCADE / RESTRICT', mono: true, cn: '级联 / 保守', keywords: '级联收回 保守收回 转授' },
    ],
  },
  {
    page: 'views',
    label: '视图',
    desc: '虚拟表 · 只存定义',
    tone: 'view',
    items: [
      { id: 'what', label: '什么是视图', keywords: '虚拟表 create view 基表' },
      { id: 'why', label: '为什么用视图', keywords: '简化 权限 逻辑独立' },
      { id: 'update', label: '视图能不能改', keywords: '可更新视图 drop view' },
    ],
  },
  {
    page: 'cheatsheet',
    label: '速查表',
    desc: '一页回顾',
    tone: 'base',
    items: [],
  },
]

export const TONE_DOT: Record<Tone, string> = {
  base: 'bg-fg-3',
  ddl: 'bg-ddl',
  dml: 'bg-dml',
  dcl: 'bg-dcl',
  view: 'bg-view',
  kw: 'bg-kw',
}

export const TONE_BADGE: Record<Tone, string> = {
  base: 'border-line-2 bg-ink-850 text-fg-2',
  ddl: 'border-ddl/35 bg-ddl/10 text-ddl',
  dml: 'border-dml/35 bg-dml/10 text-dml',
  dcl: 'border-dcl/35 bg-dcl/10 text-dcl',
  view: 'border-view/35 bg-view/10 text-view',
  kw: 'border-kw/35 bg-kw/10 text-kw',
}

