// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Callout, CodeBlock, Ic, InfoTable, PageHeader, Section, Sql } from '@/components/ui'
import { DeleteDemo } from '@/demos/DeleteDemo'
import { InsertDemo } from '@/demos/InsertDemo'
import { SelectBuilder } from '@/demos/SelectBuilder'
import { UpdateDemo } from '@/demos/UpdateDemo'

export default function Dml() {
  return (
    <div>
      <PageHeader
        tone="dml"
        badge="DML · Data Manipulation Language"
        title="数据操作语言"
        lead="DML 用来操作表里的数据。四个词：SELECT（查询）、INSERT（插入）、UPDATE（更新）、DELETE（删除）。前两个最常用，后两个最危险——忘了写 WHERE，整张表都会遭殃。"
      />

      <Section id="select" cmd="SELECT" gloss="查询">
        <p>
          <Ic>SELECT</Ic> 是 SQL 里用得最多的命令：按条件从表里取出想要的数据。
        </p>
        <CodeBlock code={`SELECT 列名 FROM 表名 WHERE 条件;`} />
        <SelectBuilder />

        <h3>几个常见写法</h3>
        <InfoTable
          head={['SQL', '结果']}
          rows={[
            [<Sql key="a">SELECT * FROM students;</Sql>, '取出所有列（* 代表全部列）、所有行'],
            [<Sql key="b">SELECT name AS 姓名, score AS 成绩 FROM students;</Sql>, '用 AS 给列起别名'],
            [<Sql key="c">SELECT name FROM students WHERE class = '一班' AND score &gt;= 90;</Sql>, '陈默（AND：两个条件都要满足）'],
            [<Sql key="d">SELECT name FROM students WHERE class IN ('一班', '三班');</Sql>, '林晓、陈默、王一、赵宁'],
            [<Sql key="e">SELECT name FROM students WHERE score BETWEEN 80 AND 90;</Sql>, '林晓、林夕、赵宁（含 80 和 90）'],
            [<Sql key="f">SELECT name FROM students WHERE name LIKE '林%';</Sql>, '林晓、林夕（% 代表任意多个字符）'],
            [<Sql key="g">SELECT * FROM students LIMIT 3;</Sql>, '只取前 3 行'],
          ]}
        />
      </Section>

      <Section id="insert" cmd="INSERT" gloss="插入">
        <p>
          <Ic>INSERT</Ic> 往表里新增一行（或多行）数据。
        </p>
        <CodeBlock code={`INSERT INTO 表名 (列1, 列2, ...) VALUES (值1, 值2, ...);`} />
        <InsertDemo />
        <ul>
          <li>列名可以省略，但值的顺序必须和表结构完全一致。</li>
          <li>
            一次插入多行：<Ic>VALUES (...), (...);</Ic>
          </li>
          <li>
            <Ic>INSERT INTO … SELECT</Ic> 可以把另一张表查出来的结果直接插进去。
          </li>
        </ul>
      </Section>

      <Section id="update" cmd="UPDATE" gloss="更新">
        <p>
          <Ic>UPDATE</Ic> 修改已有行的某些列。
        </p>
        <CodeBlock code={`UPDATE 表名 SET 列1 = 新值, 列2 = 新值 WHERE 条件;`} />
        <UpdateDemo />
        <Callout kind="warn" title="UPDATE 不写 WHERE，就是全表更新。">
          养成习惯：先用 <Ic>SELECT</Ic> 跑一遍同样的 WHERE，看清楚要改哪些行，再换成 <Ic>UPDATE</Ic>。
        </Callout>
      </Section>

      <Section id="delete" cmd="DELETE" gloss="删除">
        <p>
          <Ic>DELETE</Ic> 删除符合条件的行。
        </p>
        <CodeBlock code={`DELETE FROM 表名 WHERE 条件;`} />
        <DeleteDemo />

        <h3>DELETE、TRUNCATE、DROP 的区别</h3>
        <InfoTable
          head={['命令', '删什么', '能带 WHERE', '属于']}
          rows={[
            [<Ic key="a">DELETE FROM t WHERE …</Ic>, '数据（逐行删）', '能', 'DML'],
            [<Ic key="b">TRUNCATE TABLE t</Ic>, '清空全部数据', '不能', '多数数据库归为 DDL'],
            [<Ic key="c">DROP TABLE t</Ic>, '数据 + 表结构', '不能', 'DDL'],
          ]}
        />
        <Callout kind="warn" title="DELETE 同样不能撤销。">
          删之前先用 <Ic>SELECT</Ic> 确认范围。
        </Callout>
      </Section>
    </div>
  )
}

