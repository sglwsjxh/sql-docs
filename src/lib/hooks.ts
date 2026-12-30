// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { useEffect, useState } from 'react'

/** 响应式媒体查询 */
export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

