// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { AnimatePresence, motion } from 'framer-motion'
import { Database, KeyRound, Lock, Pencil, Plus, Search, Trash2, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { DemoFrame, type DemoStep } from '@/components/demo/DemoFrame'
import { Shake, Toast } from '@/components/demo/parts'
import { Stage } from '@/components/demo/Stage'
import { SPRING } from '@/components/demo/TableView'
import { cn } from '@/utils/cn'

type Perm = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE'
type Who = 'wang' | 'li'

type Token = {
  id: string
  perm: Perm
  /** 权限现在在谁手里：权限池 / 小王 / 小李 */
  at: 'pool' | Who
  /** 出生位置：从谁的卡片飞过来 */
  from?: Who
  /** 被收回：掉落消失 */
  gone?: boolean
  delay?: number
}

const POOL: Perm[] = ['SELECT', 'INSERT', 'UPDATE', 'DELETE']
const TOKEN_W = 74
const POOL_Y = 33
const USER_Y = 160
const CARD_X: Record<Who, number> = { wang: 0, li: 176 }

const PERM_STYLE: Record<Perm, string> = {
  SELECT: 'border-accent/50 bg-accent/15 text-accent',
  INSERT: 'border-good/50 bg-good/15 text-good',
  UPDATE: 'border-warn/50 bg-warn/15 text-warn',
  DELETE: 'border-bad/50 bg-bad/15 text-bad',
}

const PERM_ICON: Record<Perm, LucideIcon> = {
  SELECT: Search,
  INSERT: Plus,
  UPDATE: Pencil,
  DELETE: Trash2,
}

function poolTokens(): Token[] {
  return POOL.map((perm) => ({ id: perm.toLowerCase(), perm, at: 'pool' }))
}

function tokenPos(t: Token, tokens: Token[]) {
  if (t.at === 'pool') return { x: 8 + POOL.indexOf(t.perm) * 82, y: POOL_Y }
  const siblings = tokens
    .filter((o) => o.at === t.at)
    .sort((a, b) => POOL.indexOf(a.perm) - POOL.indexOf(b.perm))
  const slot = siblings.findIndex((o) => o.id === t.id)
  return { x: CARD_X[t.at] + 5 + slot * 80, y: USER_Y }
}

function UserCard({
  who,
  name,
  initial,
  has,
  keyBadge,
  shake,
}: {
  who: Who
  name: string
  initial: string
  has: boolean
  keyBadge?: boolean
  shake?: boolean
}) {
  return (
    <div className="absolute top-[110px]" style={{ left: CARD_X[who] }}>
      <Shake active={!!shake}>
        <div className="relative h-[104px] w-[164px] rounded-lg border border-line bg-ink-900/90">
          <div className="flex items-center gap-2 px-2.5 pt-2.5">
            <span
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold',
                who === 'wang' ? 'bg-ddl/20 text-ddl' : 'bg-view/20 text-view',
              )}
            >
              {initial}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[13px] leading-tight font-medium text-fg">
                {name}
                {keyBadge && (
                  <span className="flex items-center gap-0.5 rounded border border-warn/40 bg-warn/10 px-1 py-0.5 text-[9px] leading-none text-warn">
                    <KeyRound className="size-2.5" />
                    可转授
                  </span>
                )}
              </div>
              <div className="text-[10px] leading-tight text-fg-3">普通用户</div>
            </div>
          </div>

          <div className="absolute top-[50px] left-[5px] flex gap-1.5">
            <div className="h-[30px] w-[74px] rounded-md border border-dashed border-line-2" />
            <div className="h-[30px] w-[74px] rounded-md border border-dashed border-line-2" />
          </div>
          {!has && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute top-[50px] left-[5px] flex h-[30px] w-[154px] items-center justify-center gap-1 rounded-md bg-ink-900 text-[11px] text-fg-3"
            >
              <Lock className="size-3" />
              无权限
            </motion.div>
          )}
        </div>
      </Shake>
    </div>
  )
}

type SceneProps = {
  tokens: Token[]
  wangKey?: boolean
  /** 小王 → 小李 的“转授”箭头 */
  arrow?: 'idle' | 'bad'
  shake?: boolean
  toast?: ReactNode
}

function PermissionScene({ tokens, wangKey, arrow, shake, toast }: SceneProps) {
  const wangHas = tokens.some((t) => t.at === 'wang' && !t.gone)
  const liHas = tokens.some((t) => t.at === 'li' && !t.gone)
  const stroke = arrow === 'bad' ? 'var(--color-bad)' : 'var(--color-ddl)'

  return (
    <Stage designWidth={340}>
      <div className="relative" style={{ height: 272 }}>
        {/* 权限池 */}
        <div className="absolute top-0 left-0 flex h-6 items-center gap-1.5 text-[12px] text-fg-3">
          <Database className="size-3.5" />
          students 表上的权限
        </div>
        <div className="absolute top-[22px] left-0 h-[52px] w-[340px] rounded-lg border border-line bg-ink-850/90" />
        {POOL.map((p, i) => (
          <div
            key={p}
            className="absolute top-[33px] h-[30px] rounded-md border border-dashed border-line-2"
            style={{ left: 8 + i * 82, width: TOKEN_W }}
          />
        ))}

        {/* 用户 */}
        <UserCard who="wang" name="小王" initial="王" has={wangHas} keyBadge={wangKey} shake={shake} />
        <UserCard who="li" name="小李" initial="李" has={liHas} />

        {/* 转授箭头 */}
        <AnimatePresence>
          {arrow && (
            <motion.svg
              key="arrow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute top-[74px] left-0"
              width={340}
              height={38}
            >
              <path
                d="M 82 36 C 82 4, 258 4, 258 33"
                fill="none"
                stroke={stroke}
                strokeWidth={1.5}
                strokeDasharray={arrow === 'bad' ? undefined : '4 4'}
              />
              <path
                d="M 253.5 28.5 L 258 35.5 L 262.5 28.5"
                fill="none"
                stroke={stroke}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x={152} y={1} width={36} height={15} rx={4} fill="var(--color-ink-900)" />
              <text x={170} y={12} textAnchor="middle" fontSize={10} fill={stroke}>
                转授
              </text>
            </motion.svg>
          )}
        </AnimatePresence>

        {/* 权限令牌：在同一个坐标层里移动 */}
        <div className="pointer-events-none absolute inset-0">
          <AnimatePresence>
            {tokens.map((t) => {
              const pos = tokenPos(t, tokens)
              const start = t.from ? { x: CARD_X[t.from] + 5, y: USER_Y } : pos
              const Icon = PERM_ICON[t.perm]
              return (
                <motion.div
                  key={t.id}
                  initial={{ x: start.x, y: start.y, opacity: 0, scale: 0.8 }}
                  animate={{
                    x: pos.x,
                    y: pos.y + (t.gone ? 28 : 0),
                    opacity: t.gone ? 0 : 1,
                    scale: t.gone ? 0.7 : 1,
                    rotate: t.gone ? 12 : 0,
                  }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ ...SPRING, delay: t.delay ?? 0 }}
                  className={cn(
                    'absolute top-0 left-0 flex h-[30px] items-center justify-center gap-1 rounded-md border font-mono text-[11px] font-medium',
                    PERM_STYLE[t.perm],
                  )}
                  style={{ width: TOKEN_W }}
                >
                  <Icon className="size-3" />
                  {t.perm}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        <div className="absolute top-[228px] left-0 flex h-8 w-full items-center justify-center">
          <AnimatePresence mode="wait">{toast}</AnimatePresence>
        </div>
      </div>
    </Stage>
  )
}

/* ───────────────────────── GRANT ───────────────────────── */

const grantSteps: DemoStep[] = [
  {
    title: '新用户',
    caption: '小王是新来的普通用户，默认没有任何权限。',
    actor: '小王',
    sql: 'SELECT * FROM students;',
    duration: 3200,
  },
  {
    title: '① 试着查询：被拒绝',
    caption: '数据库不认识他：权限不足。',
    actor: '小王',
    sql: 'SELECT * FROM students;',
    tone: 'bad',
    duration: 3400,
  },
  {
    title: '② 管理员授权',
    caption: 'GRANT 把 students 表的 SELECT 和 UPDATE 权限交给小王。',
    actor: '管理员',
    sql: "GRANT SELECT, UPDATE ON students TO '小王';",
    marks: ['GRANT SELECT, UPDATE'],
    duration: 3800,
  },
  {
    title: '③ 现在可以查了',
    caption: '小王可以查询，也可以更新。但 INSERT、DELETE 仍然不行。',
    actor: '小王',
    sql: 'SELECT * FROM students;',
    tone: 'ok',
    duration: 3800,
  },
]

function grantTokens(step: number): Token[] {
  const t = poolTokens()
  if (step >= 2) {
    t[0].at = 'wang'
    t[2].at = 'wang'
  }
  return t
}

export function GrantDemo() {
  return (
    <DemoFrame title="GRANT · 授权" steps={grantSteps}>
      {(step) => (
        <PermissionScene
          tokens={grantTokens(step)}
          toast={
            step === 1 ? (
              <Toast key="deny" kind="bad">
                ✗ ERROR 1142: SELECT command denied to user '小王'
              </Toast>
            ) : step === 3 ? (
              <Toast key="ok" kind="ok">
                ✓ 查询成功，返回 6 行
              </Toast>
            ) : null
          }
        />
      )}
    </DemoFrame>
  )
}

/* ───────────────────────── REVOKE ───────────────────────── */

const revokeSteps: DemoStep[] = [
  {
    title: '小王现在的权限',
    caption: '小王手里有 SELECT 和 UPDATE 两个权限。',
    actor: '管理员',
    sql: "REVOKE UPDATE ON students FROM '小王';",
    duration: 3200,
  },
  {
    title: '① REVOKE 收回权限',
    caption: 'UPDATE 权限被收回，交还给管理员。',
    actor: '管理员',
    sql: "REVOKE UPDATE ON students FROM '小王';",
    marks: ['REVOKE UPDATE'],
    duration: 3600,
  },
  {
    title: '② 小王再改数据：被拒绝',
    caption: '没有 UPDATE 权限，小王改不了成绩。',
    actor: '小王',
    sql: 'UPDATE students SET score = 0;',
    tone: 'bad',
    duration: 3600,
  },
  {
    title: '③ 没收回的还能用',
    caption: 'SELECT 没被收回，小王照样可以查。',
    actor: '小王',
    sql: 'SELECT * FROM students;',
    tone: 'ok',
    duration: 3600,
  },
]

function revokeTokens(step: number): Token[] {
  const t = poolTokens()
  t[0].at = 'wang'
  t[2].at = step >= 1 ? 'pool' : 'wang'
  return t
}

export function RevokeDemo() {
  return (
    <DemoFrame title="REVOKE · 收回权限" steps={revokeSteps}>
      {(step) => (
        <PermissionScene
          tokens={revokeTokens(step)}
          toast={
            step === 2 ? (
              <Toast key="deny" kind="bad">
                ✗ ERROR 1142: UPDATE command denied to user '小王'
              </Toast>
            ) : step === 3 ? (
              <Toast key="ok" kind="ok">
                ✓ 查询成功，返回 6 行
              </Toast>
            ) : null
          }
        />
      )}
    </DemoFrame>
  )
}

/* ─────────────────── CASCADE / RESTRICT ─────────────────── */

const cascadeSteps: DemoStep[] = [
  {
    title: '初始状态',
    caption: '小王、小李都是普通用户，没有任何权限。',
    actor: '管理员',
    sql: "GRANT SELECT ON students TO '小王' WITH GRANT OPTION;",
    duration: 3200,
  },
  {
    title: '① 授权，并允许转授',
    caption: '管理员把 SELECT 给小王，加上 WITH GRANT OPTION：小王可以把这份权限再给别人。',
    actor: '管理员',
    sql: "GRANT SELECT ON students TO '小王' WITH GRANT OPTION;",
    marks: ['WITH GRANT OPTION'],
    duration: 4000,
  },
  {
    title: '② 小王转授给小李',
    caption: '小王用同样的 GRANT，把 SELECT 给了小李。现在小李的权限来自小王。',
    actor: '小王',
    sql: "GRANT SELECT ON students TO '小李';",
    duration: 4000,
  },
  {
    title: '③ RESTRICT：拒绝收回',
    caption: '管理员想收回小王的权限。RESTRICT（保守）：小李的权限依赖小王，收回会连累他，所以直接报错。',
    actor: '管理员',
    sql: "REVOKE SELECT ON students FROM '小王' RESTRICT;",
    marks: ['RESTRICT'],
    tone: 'bad',
    duration: 4600,
  },
  {
    title: '④ CASCADE：级联收回',
    caption: '换成 CASCADE（级联）：小王的权限被收回，小李从他那里拿到的权限也一起收回。',
    actor: '管理员',
    sql: "REVOKE SELECT ON students FROM '小王' CASCADE;",
    marks: ['CASCADE'],
    duration: 4600,
  },
  {
    title: '两种策略',
    caption: '一句话：CASCADE 连带收回，RESTRICT 有人转授就不能收回。',
    actor: '管理员',
    sql: "REVOKE SELECT ON students FROM '小王' CASCADE;",
    marks: ['CASCADE'],
    tone: 'ok',
    duration: 4200,
  },
]

function cascadeTokens(step: number): Token[] {
  const t = poolTokens()
  if (step === 0) return t
  t[0].at = 'wang'
  if (step === 1) return t
  const li: Token = { id: 'select-li', perm: 'SELECT', at: 'li', from: 'wang' }
  if (step === 2 || step === 3) return [...t, li]
  if (step === 4) {
    return [...t.map((x) => (x.id === 'select' ? { ...x, gone: true } : x)), { ...li, gone: true, delay: 0.6 }]
  }
  return t.filter((x) => x.id !== 'select')
}

export function CascadeDemo() {
  return (
    <DemoFrame title="CASCADE / RESTRICT · 收回权限的两种策略" steps={cascadeSteps}>
      {(step) => (
        <PermissionScene
          tokens={cascadeTokens(step)}
          wangKey={step >= 1 && step <= 4}
          arrow={step === 2 || step === 3 ? 'idle' : step === 4 ? 'bad' : undefined}
          shake={step === 3}
          toast={
            step === 3 ? (
              <Toast key="restrict" kind="bad">
                ✗ RESTRICT：小李 的权限依赖这份授权，拒绝收回
              </Toast>
            ) : step === 4 ? (
              <Toast key="cascade" kind="warn">
                级联收回：小王、小李 都没了 SELECT
              </Toast>
            ) : step === 5 ? (
              <Toast key="done" kind="ok">
                ✓ 权限已全部收回
              </Toast>
            ) : null
          }
        />
      )}
    </DemoFrame>
  )
}

