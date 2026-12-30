// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Fragment } from 'react'
import { ArrowRight, Database, FileCode2, Sparkles, Table2, User } from 'lucide-react'
import { Ic, ResultTable, Section } from '@/components/ui'
import { JourneyDemo } from '@/demos/JourneyDemo'
import { students } from '@/data/sample'
import { TONE_BADGE, TONE_DOT, type Tone } from '@/lib/nav'
import { cn } from '@/utils/cn'

const FLOW = [
  { icon: User, label: '你', sub: '想查什么' },
  { icon: FileCode2, label: 'SQL 语句', sub: 'SELECT …', mono: true },
  { icon: Database, label: '数据库', sub: '照着执行' },
  { icon: Table2, label: '结果', sub: '一张表' },
]

const CATEGORIES: {
  tone: Tone
  badge: string
  title: string
  desc: string
  cmds: string[]
  href: string
}[] = [
  {
    tone: 'ddl',
    badge: 'DDL',
    title: '数据定义语言',
    desc: '管结构：建表、改表、删表',
    cmds: ['CREATE', 'ALTER', 'DROP'],
    href: '#/ddl',
  },
  {
    tone: 'dml',
    badge: 'DML',
    title: '数据操作语言',
    desc: '管数据：查、增、改、删',
    cmds: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'],
    href: '#/dml',
  },
  {
    tone: 'dcl',
    badge: 'DCL',
    title: '数据控制语言',
    desc: '管权限：授权、收回',
    cmds: ['GRANT', 'REVOKE'],
    href: '#/dcl',
  },
  {
    tone: 'view',
    badge: '视图',
    title: '虚拟表',
    desc: '只存定义，不存真实数据',
    cmds: ['CREATE VIEW', 'DROP VIEW'],
    href: '#/views',
  },
]

const MEMORY = [
  <>DDL 管<strong>结构</strong>，DML 管<strong>内容</strong>，DCL 管<strong>权限</strong>。</>,
  <>写 SQL 大题必用：去重 <Ic>DISTINCT</Ic>、分组 <Ic>GROUP BY</Ic>、排序 <Ic>ORDER BY</Ic>。</>,
  <>视图是<strong>虚拟表</strong>：只存定义，不存真实数据。</>,
  <>收回权限：<Ic>Cascade</Ic> 连带收回，<Ic>Restrict</Ic> 有人转授就不能收回。</>,
]

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink-900 px-3 py-1 text-xs text-fg-2">
          <Sparkles className="size-3.5 text-accent" />
          SQL 基础文档
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-fg sm:text-[42px] sm:leading-[1.15]">
          用动画看懂 SQL
        </h1>
        <p className="mt-4 max-w-[60ch] text-[16px] leading-[1.8] text-fg-2">
          从建表、增删改查，到权限和视图。只讲最常用的基础命令，每一条都配一个看得见的动画——表里发生了什么，一目了然。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="#/ddl"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-ink-950 transition-opacity hover:opacity-90"
          >
            从 DDL 开始
            <ArrowRight className="size-4" />
          </a>
          <a
            href="#/cheatsheet"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-2 bg-ink-900 px-4 py-2 text-sm font-medium text-fg-2 transition-colors hover:border-fg-3 hover:text-fg"
          >
            直接看速查表
          </a>
        </div>
      </div>

      <div className="mt-8">
        <JourneyDemo />
      </div>

      <Section id="intro" title="SQL 是什么">
        <p>
          SQL（Structured Query Language，结构化查询语言）是和数据库对话用的语言。你写一条语句，数据库照着执行，再把结果交给你。
        </p>
        <div className="my-5 flex flex-wrap items-center gap-2">
          {FLOW.map((s, i) => (
            <Fragment key={s.label}>
              {i > 0 && <ArrowRight className="size-4 text-fg-3" />}
              <div className="flex items-center gap-2.5 rounded-lg border border-line bg-ink-900/60 px-3 py-2">
                <s.icon className="size-4 text-accent" />
                <div>
                  <div className={cn('text-[14px] font-medium text-fg', s.mono && 'font-mono')}>{s.label}</div>
                  <div className="text-[11px] text-fg-3">{s.sub}</div>
                </div>
              </div>
            </Fragment>
          ))}
        </div>
        <p>
          SQL 的命令不多，按用途分成几类：<strong>DDL</strong> 定义结构，<strong>DML</strong> 操作数据，<strong>DCL</strong> 控制权限。把这几类分清楚，剩下的就是记住每类里的几个关键词。
        </p>
      </Section>

      <Section id="sample" title="示例表">
        <p>
          后面所有动画都用同一张表 <Ic>students</Ic>：6 名学生，4 个字段。
        </p>
        <ResultTable
          columns={['id', 'name', 'class', 'score']}
          rows={students.map((s) => [s.id, s.name, s.class, s.score])}
          caption="students 表 · 6 行"
        />
        <ul>
          <li>
            <Ic>id</Ic>：学号，整数
          </li>
          <li>
            <Ic>name</Ic>：姓名，文本
          </li>
          <li>
            <Ic>class</Ic>：班级，文本
          </li>
          <li>
            <Ic>score</Ic>：成绩，整数
          </li>
        </ul>
      </Section>

      <Section id="categories" title="四类语句">
        <p>按这个顺序读最顺：先建表（DDL），再往里放数据（DML），然后管谁能碰（DCL），最后看视图。</p>
        <div className="my-5 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((c) => (
            <a
              key={c.badge}
              href={c.href}
              className="group rounded-xl border border-line bg-ink-900/50 p-4 transition-colors hover:border-line-2 hover:bg-ink-850"
            >
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px]',
                  TONE_BADGE[c.tone],
                )}
              >
                <span className={cn('size-1.5 rounded-full', TONE_DOT[c.tone])} />
                {c.badge}
              </span>
              <div className="mt-2.5 flex items-center gap-1 text-[16px] font-semibold text-fg">
                {c.title}
                <ArrowRight className="size-4 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-fg-2" />
              </div>
              <p className="mt-1 text-[13.5px] text-fg-2">{c.desc}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.cmds.map((cmd) => (
                  <span
                    key={cmd}
                    className="rounded border border-line bg-ink-800/70 px-1.5 py-0.5 font-mono text-[11.5px] text-fg-2"
                  >
                    {cmd}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>

        <div className="my-5 rounded-xl border border-line bg-ink-900/50 p-4">
          <div className="text-[14px] font-semibold text-fg">一句话速记</div>
          <ul className="mt-2 space-y-1.5 text-[14px] leading-[1.8] text-fg-2">
            {MEMORY.map((m, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-0.5 font-mono text-[12px] text-fg-3">{i + 1}</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  )
}

