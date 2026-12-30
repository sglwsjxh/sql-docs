// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Callout, CodeBlock, Ic, InfoTable, PageHeader, Section } from '@/components/ui'
import { CascadeDemo, GrantDemo, RevokeDemo } from '@/demos/DclDemos'

export default function Dcl() {
  return (
    <div>
      <PageHeader
        tone="dcl"
        badge="DCL · Data Control Language"
        title="数据控制语言"
        lead="DCL 用来控制谁能对数据做什么。数据库默认谁都不信：新建的用户什么权限都没有，需要管理员用 GRANT 授权；人走了，用 REVOKE 收回。"
      />

      <Section id="grant" cmd="GRANT" gloss="授权">
        <p>
          <Ic>GRANT</Ic> 把某个对象上的权限授予用户。
        </p>
        <CodeBlock
          code={`GRANT 权限1, 权限2 ON 表名 TO 用户;
GRANT ALL PRIVILEGES ON 表名 TO 用户;            -- 全部权限
GRANT SELECT ON 表名 TO 用户 WITH GRANT OPTION;  -- 允许他把权限再转给别人`}
        />
        <GrantDemo />
        <ul>
          <li>
            常见权限：<Ic>SELECT</Ic>、<Ic>INSERT</Ic>、<Ic>UPDATE</Ic>、<Ic>DELETE</Ic>、<Ic>CREATE</Ic>、<Ic>DROP</Ic>。
          </li>
          <li>
            <Ic>WITH GRANT OPTION</Ic>：拿到权限的人，可以把它再授予别人。
          </li>
        </ul>
      </Section>

      <Section id="revoke" cmd="REVOKE" gloss="收回">
        <p>
          <Ic>REVOKE</Ic> 把权限收回来。
        </p>
        <CodeBlock code={`REVOKE 权限1, 权限2 ON 表名 FROM 用户;`} />
        <RevokeDemo />
      </Section>

      <Section id="cascade" cmd="CASCADE / RESTRICT" gloss="级联 / 保守">
        <p>
          如果小王把权限转给了小李，管理员要收回小王的权限时就会遇到一个问题：小李的那份怎么办？SQL 给了两种选择。
        </p>
        <InfoTable
          head={['关键字', '含义']}
          rows={[
            [<Ic key="a">CASCADE</Ic>, '级联收回：连带把下级（小李）的权限一起收回'],
            [<Ic key="b">RESTRICT</Ic>, '保守收回：只要有人（小李）依赖这份权限，就拒绝收回并报错'],
          ]}
        />
        <CodeBlock
          code={`REVOKE SELECT ON students FROM '小王' CASCADE;
REVOKE SELECT ON students FROM '小王' RESTRICT;`}
        />
        <CascadeDemo />
        <Callout kind="note" title="注意：">
          <Ic>CASCADE</Ic> / <Ic>RESTRICT</Ic> 是标准 SQL 的写法。MySQL 不支持这两个关键字（直接收回，不级联）；Oracle 的 <Ic>CASCADE</Ic> 用在删除约束上，含义不同。
        </Callout>
      </Section>
    </div>
  )
}

