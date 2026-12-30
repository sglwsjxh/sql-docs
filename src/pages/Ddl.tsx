// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Callout, CodeBlock, Ic, InfoTable, PageHeader, Section } from '@/components/ui'
import { AlterTableDemo } from '@/demos/AlterTableDemo'
import { CreateTableDemo } from '@/demos/CreateTableDemo'
import { DropTableDemo } from '@/demos/DropTableDemo'

export default function Ddl() {
  return (
    <div>
      <PageHeader
        tone="ddl"
        badge="DDL · Data Definition Language"
        title="数据定义语言"
        lead="DDL 用来定义和修改数据库的结构：表、列和约束。结构定好了，DML 才能往里面放数据。核心只有三个词：CREATE（创建）、ALTER（修改）、DROP（删除）。"
      />

      <Section id="create" cmd="CREATE" gloss="创建">
        <p>
          <Ic>CREATE TABLE</Ic> 用来新建一张表。你要告诉数据库：表叫什么、有哪些列、每一列存什么类型的数据。
        </p>
        <CodeBlock
          code={`CREATE TABLE 表名 (
  列名  数据类型  [约束],
  列名  数据类型,
  ...
);`}
        />
        <CreateTableDemo />

        <h3>常用数据类型</h3>
        <InfoTable
          head={['类型', '存什么', '例子']}
          rows={[
            [<Ic key="a">INT</Ic>, '整数', '88'],
            [<Ic key="b">VARCHAR(n)</Ic>, '最多 n 个字符的文本', "'林晓'"],
            [<Ic key="c">DECIMAL(p, s)</Ic>, '定点小数：共 p 位数字，其中 s 位小数', '88.5'],
            [<Ic key="d">DATE</Ic>, '日期', "'2026-09-01'"],
            [<Ic key="e">DATETIME</Ic>, '日期 + 时间', "'2026-09-01 08:30:00'"],
            [<Ic key="f">BOOLEAN</Ic>, '真 / 假（很多数据库用 TINYINT(1)）', 'TRUE'],
          ]}
        />

        <h3>常用约束</h3>
        <InfoTable
          head={['约束', '含义']}
          rows={[
            [<Ic key="a">PRIMARY KEY</Ic>, '主键：值唯一、不能为空，用来区分每一行'],
            [<Ic key="b">NOT NULL</Ic>, '这一列必须有值'],
            [<Ic key="c">UNIQUE</Ic>, '值不能重复'],
            [<Ic key="d">DEFAULT 值</Ic>, '不填时使用默认值'],
            [<Ic key="e">FOREIGN KEY … REFERENCES</Ic>, '外键：这一列的值必须在另一张表里存在'],
          ]}
        />

        <CodeBlock
          code={`CREATE DATABASE school;   -- 先建数据库
USE school;               -- 再切换过去

CREATE TABLE students (
  id     INT         PRIMARY KEY,
  name   VARCHAR(20) NOT NULL,
  class  VARCHAR(10) DEFAULT '一班',
  score  INT         DEFAULT 0
);`}
        />
      </Section>

      <Section id="alter" cmd="ALTER" gloss="修改">
        <p>
          表建好之后想改结构，用 <Ic>ALTER TABLE</Ic>：加一列、改一列的类型、删一列，或者给表改名。
        </p>
        <CodeBlock
          code={`ALTER TABLE 表名 ADD    COLUMN 列名 数据类型;   -- 加一列
ALTER TABLE 表名 MODIFY COLUMN 列名 数据类型;   -- 改类型
ALTER TABLE 表名 DROP   COLUMN 列名;           -- 删一列
ALTER TABLE 表名 RENAME TO 新表名;             -- 改表名`}
        />
        <AlterTableDemo />
        <Callout kind="note" title="写法因数据库而异：">
          MySQL 用 <Ic>MODIFY COLUMN</Ic>；SQL Server、PostgreSQL 和标准 SQL 用 <Ic>ALTER COLUMN</Ic>。语法不用背，用到时查一下手册即可。
        </Callout>
      </Section>

      <Section id="drop" cmd="DROP" gloss="删除">
        <p>
          <Ic>DROP TABLE</Ic> 把整张表删掉：结构和数据一起消失。
        </p>
        <CodeBlock code={`DROP TABLE 表名;\nDROP TABLE IF EXISTS 表名;   -- 表不存在也不报错`} />
        <DropTableDemo />
        <Callout kind="warn" title="DROP 不能撤销。">
          删之前先确认这张表真的不需要了。
        </Callout>
        <Callout kind="tip" title="为什么主表删不掉？">
          外键约束在保护数据的一致性：只要副表里还有行指向主表，主表就不能先消失。两种办法：先删副表，或者先删掉外键约束。
        </Callout>
      </Section>
    </div>
  )
}

