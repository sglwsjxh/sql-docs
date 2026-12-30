// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { useEffect, useRef } from 'react'
import { Layout } from '@/components/Layout'
import { RouteProvider, useHashRoute } from '@/lib/router'
import CheatSheet from '@/pages/CheatSheet'
import Dcl from '@/pages/Dcl'
import Ddl from '@/pages/Ddl'
import Dml from '@/pages/Dml'
import Home from '@/pages/Home'
import Keywords from '@/pages/Keywords'
import Views from '@/pages/Views'

const PAGES: Record<string, () => React.JSX.Element> = {
  '': Home,
  ddl: Ddl,
  dml: Dml,
  keywords: Keywords,
  dcl: Dcl,
  views: Views,
  cheatsheet: CheatSheet,
}

export function App() {
  const route = useHashRoute()
  const prevPage = useRef(route.page)

  // 换页滚到顶部；同页内跳锚点时平滑滚动
  useEffect(() => {
    const samePage = prevPage.current === route.page
    prevPage.current = route.page
    const id = requestAnimationFrame(() => {
      const el = route.section ? document.getElementById(`sec-${route.section}`) : null
      if (el) el.scrollIntoView({ behavior: samePage ? 'smooth' : 'auto', block: 'start' })
      else window.scrollTo({ top: 0, behavior: 'auto' })
    })
    return () => cancelAnimationFrame(id)
  }, [route.path])

  const Page = PAGES[route.page] ?? Home

  return (
    <RouteProvider route={route}>
      <Layout>
        <Page />
      </Layout>
    </RouteProvider>
  )
}

export default App

