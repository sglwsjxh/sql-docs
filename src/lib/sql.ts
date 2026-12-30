// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

export type SqlTokenType = 'kw' | 'fn' | 'str' | 'num' | 'comment' | 'ident' | 'punct' | 'ws'

export type SqlToken = {
  type: SqlTokenType
  text: string
  start: number
  end: number
}

const KEYWORDS = new Set(
  [
    'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
    'CREATE', 'ALTER', 'DROP', 'TABLE', 'VIEW', 'AS', 'AND', 'OR', 'NOT', 'IN', 'IS',
    'NULL', 'LIKE', 'BETWEEN', 'DISTINCT', 'GROUP', 'BY', 'ORDER', 'ASC', 'DESC',
    'HAVING', 'LIMIT', 'OFFSET', 'GRANT', 'REVOKE', 'ON', 'TO', 'ALL', 'PRIVILEGES',
    'CASCADE', 'RESTRICT', 'WITH', 'OPTION', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES',
    'COLUMN', 'ADD', 'MODIFY', 'TRUNCATE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'UNION',
    'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'INDEX', 'UNIQUE', 'DEFAULT', 'CHECK',
    'CONSTRAINT', 'USER', 'IDENTIFIED', 'SHOW', 'DATABASES', 'DATABASE', 'USE', 'IF',
    'EXISTS', 'RENAME', 'CHANGE', 'DECIMAL', 'DEC', 'INT', 'VARCHAR', 'TEXT', 'DATE',
    'DATETIME', 'BOOLEAN', 'FLOAT', 'DOUBLE', 'CHAR', 'AUTO_INCREMENT', 'ENGINE',
    'CHARSET', 'REPLACE', 'EXPLAIN', 'DESCRIBE', 'BEGIN', 'COMMIT', 'ROLLBACK',
    'TRANSACTION', 'FULL', 'OUTER', 'CROSS', 'USING', 'ANY', 'INTERSECT', 'EXCEPT',
  ].map((k) => k),
)

const FUNCTIONS = new Set(['COUNT', 'AVG', 'SUM', 'MAX', 'MIN', 'ROUND', 'CONCAT', 'UPPER', 'LOWER', 'LENGTH', 'NOW', 'IFNULL', 'COALESCE'])

// 最后一组是“兜底”：中文表名、列名等任何没被前面规则匹配的字符，按标识符处理
const TOKEN_RE =
  /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:''|[^'])*'|"[^"]*")|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([(),;.*=<>!+\-/]+)|([\s\S])/g

/** 把一条 SQL 切成带位置的 token，供高亮和“划重点”使用 */
export function tokenizeSql(code: string): SqlToken[] {
  const out: SqlToken[] = []
  let m: RegExpExecArray | null
  TOKEN_RE.lastIndex = 0
  while ((m = TOKEN_RE.exec(code))) {
    const text = m[0]
    let type: SqlTokenType = 'punct'
    if (m[1]) type = 'comment'
    else if (m[2]) type = 'str'
    else if (m[3]) type = 'num'
    else if (m[4]) {
      const up = text.toUpperCase()
      type = FUNCTIONS.has(up) ? 'fn' : KEYWORDS.has(up) ? 'kw' : 'ident'
    } else if (m[5]) type = 'ws'
    else if (m[7]) type = 'ident'
    out.push({ type, text, start: m.index, end: m.index + text.length })
  }
  return out
}

