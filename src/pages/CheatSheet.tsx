// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Ic, InfoTable, PageHeader, Section, Sql } from '@/components/ui'

const COMMANDS: [string, string, string][] = [
  ['CREATE TABLE', 'CREATE TABLE 表名 (列名 类型 [约束], …);', '建表：只定义结构'],
  ['ALTER TABLE', 'ALTER TABLE 表名 ADD / MODIFY / DROP COLUMN …;', '改表结构：加列、改类型、删列'],
  ['DROP TABLE', 'DROP TABLE 表名;', '删表：结构和数据一起没'],
  ['SELECT', 'SELECT 列 FROM 表 WHERE 条件;', '查询'],
  ['INSERT', 'INSERT INTO 表 (列…) VALUES (值…);', '插入一行或多行'],
  ['UPDATE', 'UPDATE 表 SET 列 = 值 WHERE 条件;', '更新；漏写 WHERE = 全表更新'],
  ['DELETE', 'DELETE FROM 表 WHERE 条件;', '删除行；漏写 WHERE = 清空'],
  ['TRUNCATE', 'TRUNCATE TABLE 表;', '清空整张表，不能带 WHERE'],
  ['DISTINCT', 'SELECT DISTINCT 列 FROM 表;', '去重'],
  ['ORDER BY', '… ORDER BY 列 [ASC | DESC];', '排序，写在语句最后'],
  ['GROUP BY', '… GROUP BY 列 [HAVING 条件];', '分组统计'],
  ['GRANT', 'GRANT 权限 ON 表 TO 用户;', '授权'],
  ['REVOKE', 'REVOKE 权限 ON 表 FROM 用户 [CASCADE | RESTRICT];', '收回权限'],
  ['CREATE VIEW', 'CREATE VIEW 视图名 AS SELECT …;', '建视图：只存定义，不存数据'],
  ['DROP VIEW', 'DROP VIEW 视图名;', '删视图，不影响基表'],
]

const KEYWORDS: [string, string, string][] = [
  ['WHERE', '筛选行', "WHERE score >= 80"],
  ['AND / OR / NOT', '组合多个条件', "class = '一班' AND score >= 90"],
  ['IN', '在集合里', "class IN ('一班', '三班')"],
  ['BETWEEN', '在范围内（含两端）', 'score BETWEEN 80 AND 90'],
  ['LIKE', '模糊匹配：% 任意多个字符，_ 恰好一个', "name LIKE '林%'"],
  ['IS NULL', '是空值', 'score IS NULL'],
  ['AS', '起别名', 'COUNT(*) AS 人数'],
  ['DISTINCT', '去重', 'SELECT DISTINCT class'],
  ['GROUP BY', '分组，配合 COUNT / SUM / AVG / MAX / MIN', 'GROUP BY class'],
  ['HAVING', '筛选分组后的结果', 'HAVING COUNT(*) > 1'],
  ['ORDER BY', '排序：ASC 升序（默认），DESC 降序', 'ORDER BY score DESC'],
  ['LIMIT', '只取前 n 行', 'LIMIT 3'],
]

const PITFALLS = [
  <>
    <Ic>UPDATE</Ic> / <Ic>DELETE</Ic> 忘写 <Ic>WHERE</Ic>：全表遭殃。先用 <Ic>SELECT</Ic> 确认范围。
  </>,
  <>
    <Ic>GROUP BY</Ic> 之后，<Ic>SELECT</Ic> 里的普通列必须同时出现在 <Ic>GROUP BY</Ic> 里。
  </>,
  <>
    <Ic>WHERE</Ic> 在分组前筛选行，<Ic>HAVING</Ic> 在分组后筛选组；<Ic>WHERE</Ic> 里不能有聚合函数。
  </>,
  <>
    被外键引用的主表不能直接 <Ic>DROP</Ic>：先删副表，或者先删外键约束。
  </>,
  <>
    视图只存定义；<Ic>DROP VIEW</Ic> 不会删基表数据。
  </>,
  <>
    <Ic>ORDER BY</Ic> 写在最后，默认升序 <Ic>ASC</Ic>。
  </>,
  <>
    <Ic>RESTRICT</Ic>：有人转授就不能收回。<Ic>CASCADE</Ic>：连带下级一起收回。
  </>,
]

export default function CheatSheet() {
  return (
    <div>
      <PageHeader
        tone="base"
        badge="速查"
        title="一页速查"
        lead="把前面所有命令压缩到一页。忘了某个词是干什么的，翻这里。"
      />

      <Section id="types" title="四类语句">
        <InfoTable
          head={['类别', '全称', '管什么', '关键词']}
          rows={[
            ['DDL', 'Data Definition Language', '结构', 'CREATE、ALTER、DROP'],
            ['DML', 'Data Manipulation Language', '数据', 'SELECT、INSERT、UPDATE、DELETE'],
            ['DCL', 'Data Control Language', '权限', 'GRANT、REVOKE'],
            ['视图', 'View', '虚拟表', 'CREATE VIEW、DROP VIEW'],
          ]}
        />
      </Section>

      <Section id="commands" title="命令速查">
        <InfoTable
          head={['命令', '语法', '一句话']}
          rows={COMMANDS.map(([cmd, syntax, note]) => [
            <Ic key="c">{cmd}</Ic>,
            <Sql key="s">{syntax}</Sql>,
            note,
          ])}
        />
      </Section>

      <Section id="keywords" title="常用关键字">
        <InfoTable
          head={['关键字', '作用', '例子']}
          rows={KEYWORDS.map(([kw, note, eg]) => [<Ic key="k">{kw}</Ic>, note, <Sql key="e">{eg}</Sql>])}
        />
      </Section>

      <Section id="pitfalls" title="容易踩的坑">
        <ul>
          {PITFALLS.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

