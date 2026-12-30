// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Callout, CodeBlock, Ic, InfoTable, PageHeader, Section, Sql } from '@/components/ui'
import { ClauseOrderDemo } from '@/demos/ClauseOrderDemo'
import { DistinctDemo } from '@/demos/DistinctDemo'
import { GroupByDemo } from '@/demos/GroupByDemo'
import { OrderByDemo } from '@/demos/OrderByDemo'

export default function Keywords() {
  return (
    <div>
      <PageHeader
        tone="kw"
        badge="常用关键字"
        title="筛选 · 去重 · 分组 · 排序"
        lead="SELECT 的几个好搭档：WHERE 筛选行，DISTINCT 去重，GROUP BY 分组统计，ORDER BY 排序。写 SQL 的大题基本都会用到它们。"
      />

      <Section id="where" cmd="WHERE" gloss="筛选">
        <p>
          <Ic>WHERE</Ic> 用来筛选行：只有满足条件的行才会进入结果。
        </p>
        <InfoTable
          head={['写法', '含义', '例子']}
          rows={[
            [<Ic key="a">=</Ic>, '等于', <Sql key="1">class = '一班'</Sql>],
            [<Ic key="b">&lt;&gt; 或 !=</Ic>, '不等于', <Sql key="2">class &lt;&gt; '一班'</Sql>],
            [<Ic key="c">&gt; &lt; &gt;= &lt;=</Ic>, '大小比较', <Sql key="3">score &gt;= 80</Sql>],
            [<Ic key="d">BETWEEN a AND b</Ic>, '在 a 到 b 之间（含两端）', <Sql key="4">score BETWEEN 80 AND 90</Sql>],
            [<Ic key="e">IN (…)</Ic>, '在集合里', <Sql key="5">class IN ('一班', '三班')</Sql>],
            [<Ic key="f">LIKE</Ic>, '模糊匹配', <Sql key="6">name LIKE '林%'</Sql>],
            [<Ic key="g">IS NULL</Ic>, '是空值', <Sql key="7">score IS NULL</Sql>],
            [<Ic key="h">AND / OR / NOT</Ic>, '组合多个条件', <Sql key="8">class = '一班' AND score &gt;= 90</Sql>],
          ]}
        />
        <p>
          <Ic>LIKE</Ic> 有两个通配符：<Ic>%</Ic> 匹配任意多个字符（可以是 0 个），<Ic>_</Ic> 恰好匹配一个字符。
        </p>
        <InfoTable
          head={['模式', '匹配到的姓名']}
          rows={[
            [<Sql key="a">'林%'</Sql>, '林晓、林夕（以“林”开头）'],
            [<Sql key="b">'%宇'</Sql>, '周宇（以“宇”结尾）'],
            [<Sql key="c">'_宇'</Sql>, '周宇（恰好两个字）'],
          ]}
        />
      </Section>

      <Section id="distinct" cmd="DISTINCT" gloss="去重">
        <p>
          <Ic>DISTINCT</Ic> 去掉结果里重复的行。
        </p>
        <CodeBlock code={`SELECT DISTINCT class FROM students;`} />
        <DistinctDemo />
        <ul>
          <li>
            <Ic>DISTINCT</Ic> 作用于它后面所有的列：<Ic>SELECT DISTINCT class, name</Ic> 是按“班级 + 姓名”的组合去重。
          </li>
          <li>
            <Ic>COUNT(DISTINCT class)</Ic> 可以统计不重复的班级数。
          </li>
        </ul>
      </Section>

      <Section id="order-by" cmd="ORDER BY" gloss="排序">
        <p>
          <Ic>ORDER BY</Ic> 给结果排序，写在整条语句的最后。
        </p>
        <CodeBlock code={`SELECT * FROM students ORDER BY score DESC;`} />
        <OrderByDemo />
        <ul>
          <li>
            <Ic>ASC</Ic> 升序（默认值），<Ic>DESC</Ic> 降序。
          </li>
          <li>
            可以按多个列排：<Ic>ORDER BY class, score DESC</Ic>——先按班级，同班内再按成绩降序。
          </li>
        </ul>
      </Section>

      <Section id="group-by" cmd="GROUP BY" gloss="分组">
        <p>
          <Ic>GROUP BY</Ic> 把行按某一列分成若干组，再对每一组做统计。
        </p>
        <CodeBlock
          code={`SELECT class, COUNT(*) AS 人数, AVG(score) AS 平均分
FROM students
GROUP BY class;`}
        />
        <GroupByDemo />

        <h3>常用聚合函数</h3>
        <InfoTable
          head={['函数', '作用']}
          rows={[
            [<Ic key="a">COUNT(*)</Ic>, '这一组有多少行'],
            [<Ic key="b">COUNT(列)</Ic>, '这一列里非空值的个数'],
            [<Ic key="c">SUM(列)</Ic>, '总和'],
            [<Ic key="d">AVG(列)</Ic>, '平均值'],
            [<Ic key="e">MAX(列) / MIN(列)</Ic>, '最大值 / 最小值'],
          ]}
        />

        <h3>WHERE 和 HAVING 的区别</h3>
        <InfoTable
          head={['关键字', '筛选什么', '什么时候执行', '条件里能有聚合函数吗']}
          rows={[
            [<Ic key="a">WHERE</Ic>, '行', '分组之前', '不能'],
            [<Ic key="b">HAVING</Ic>, '组', '分组之后', '能（通常就是 COUNT、AVG 这些）'],
          ]}
        />
        <CodeBlock
          code={`SELECT class, COUNT(*) AS 人数
FROM students
WHERE score >= 60          -- 先排除不及格的学生
GROUP BY class
HAVING COUNT(*) > 1;       -- 再只保留人数大于 1 的班`}
        />
        <Callout kind="tip" title="一条规则：">
          <Ic>SELECT</Ic> 里出现的普通列（非聚合），必须同时出现在 <Ic>GROUP BY</Ic> 里。
        </Callout>
      </Section>

      <Section id="order" title="执行顺序">
        <p>
          写 SQL 的顺序，和数据库真正执行的顺序不一样。
        </p>
        <ClauseOrderDemo />
      </Section>
    </div>
  )
}

