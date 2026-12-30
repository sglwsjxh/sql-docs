// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Callout, CodeBlock, Ic, InfoTable, MiniCode, PageHeader, Section } from '@/components/ui'
import { ViewDemo } from '@/demos/ViewDemo'

const WHY = [
  {
    n: '1',
    title: '简化复杂查询',
    desc: '把一长串 SELECT 存成视图，以后直接查视图，不用重复写。',
    code: `CREATE VIEW class_stats AS
SELECT class, COUNT(*) AS 人数, AVG(score) AS 平均分
FROM students
GROUP BY class;

SELECT * FROM class_stats;`,
  },
  {
    n: '2',
    title: '权限控制',
    desc: '只把视图给用户看，他只能看到一部分列、一部分行，基表里的其他数据碰不到。',
    code: `GRANT SELECT ON good_students TO '小王';
-- 小王只能看到 80 分以上的姓名和成绩`,
  },
  {
    n: '3',
    title: '逻辑独立',
    desc: '基表结构变了，只要视图的定义还能用，依赖视图的查询就不用改。',
    code: `CREATE OR REPLACE VIEW good_students AS
SELECT name, score FROM students WHERE score >= 90;`,
  },
]

export default function Views() {
  return (
    <div>
      <PageHeader
        tone="view"
        badge="视图 · View"
        title="视图：虚拟表"
        lead="视图是一条被存起来的 SELECT 语句。它只存定义，不存真实数据——查视图的时候，数据库现去基表里查。所以视图也叫“虚拟表”。"
      />

      <Section id="what" title="什么是视图">
        <p>
          先看一张真实的表：<Ic>students</Ic>，数据实实在在存在磁盘上。视图则不一样。
        </p>
        <CodeBlock
          code={`CREATE VIEW good_students AS
SELECT name, score FROM students WHERE score >= 80;

SELECT * FROM good_students;   -- 像查表一样查视图`}
        />
        <ViewDemo />
        <Callout kind="tip" title="一句话记住：">
          视图是虚拟表，只存定义，不存真实数据。
        </Callout>
      </Section>

      <Section id="why" title="为什么用视图">
        <p>三个最常见的理由。</p>
        <div className="my-5 grid gap-3">
          {WHY.map((w) => (
            <div key={w.n} className="rounded-xl border border-line bg-ink-900/50 p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-view/15 font-mono text-[12px] font-semibold text-view">
                  {w.n}
                </span>
                <span className="text-[15px] font-semibold text-fg">{w.title}</span>
              </div>
              <p className="mt-2 text-[14px] leading-[1.8] text-fg-2">{w.desc}</p>
              <MiniCode code={w.code} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="update" title="视图能不能改">
        <p>
          <strong>简单视图可以改</strong>：对视图的 INSERT / UPDATE / DELETE 会穿透到基表。复杂视图（用了聚合、DISTINCT、多表连接）一般只能查，不能改。
        </p>
        <CodeBlock
          code={`UPDATE good_students SET score = 100 WHERE name = '陈默';
-- 实际改的是 students 表里陈默那一行`}
        />
        <p>
          删除视图用 <Ic>DROP VIEW</Ic>：只删视图，基表的数据还在。
        </p>
        <CodeBlock code={`DROP VIEW good_students;`} />

        <h3>视图和表的区别</h3>
        <InfoTable
          head={['', '表', '视图']}
          rows={[
            ['数据', '真实存储在磁盘上', '不存储，每次现查'],
            ['占用空间', '占空间', '只占一条定义'],
            ['增删改', '可以', '简单视图可以，复杂视图不行'],
            ['删除', <Ic key="a">DROP TABLE</Ic>, <Ic key="b">DROP VIEW</Ic>],
          ]}
        />
        <Callout kind="note" title="反过来也要知道：">
          基表被 <Ic>DROP TABLE</Ic> 删掉以后，依赖它的视图也就失效了。
        </Callout>
      </Section>
    </div>
  )
}

