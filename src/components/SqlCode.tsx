// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { Fragment, useMemo } from 'react'
import { tokenizeSql, type SqlToken, type SqlTokenType } from '@/lib/sql'

const CLASS: Record<SqlTokenType, string> = {
  kw: 'sql-kw',
  fn: 'sql-fn',
  str: 'sql-str',
  num: 'sql-num',
  comment: 'sql-comment',
  ident: 'sql-ident',
  punct: 'sql-punct',
  ws: '',
}

type Props = {
  code: string
  /** 需要划重点的片段（按字面匹配第一次出现） */
  marks?: string[]
  /** 只显示前 n 个字符（打字机效果） */
  reveal?: number
}

export function SqlCode({ code, marks, reveal }: Props) {
  const tokens = useMemo(() => tokenizeSql(code), [code])

  const ranges = useMemo(() => {
    if (!marks?.length) return []
    return marks
      .map((m) => {
        const s = code.indexOf(m)
        return s < 0 ? null : ([s, s + m.length] as const)
      })
      .filter((r): r is readonly [number, number] => r !== null)
  }, [code, marks])

  const visible = useMemo(() => {
    if (reveal === undefined) return tokens
    return tokens.filter((t) => t.start < reveal)
  }, [tokens, reveal])

  const runs: { marked: boolean; tokens: SqlToken[] }[] = []
  for (const t of visible) {
    const marked = ranges.some(([s, e]) => t.start >= s && t.end <= e)
    const text = reveal === undefined ? t.text : t.text.slice(0, Math.max(0, reveal - t.start))
    const last = runs[runs.length - 1]
    if (last && last.marked === marked) last.tokens.push({ ...t, text })
    else runs.push({ marked, tokens: [{ ...t, text }] })
  }

  return (
    <>
      {runs.map((run, i) => {
        const spans = run.tokens.map((t, j) => (
          <span key={j} className={CLASS[t.type]}>
            {t.text}
          </span>
        ))
        return run.marked ? (
          <mark key={i} className="sql-mark">
            {spans}
          </mark>
        ) : (
          <Fragment key={i}>{spans}</Fragment>
        )
      })}
    </>
  )
}

