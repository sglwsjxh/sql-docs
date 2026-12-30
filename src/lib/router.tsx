// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Route = {
  /** 页面段：空字符串是首页 */
  page: string
  /** 页内锚点 */
  section: string | null
  path: string
}

function parse(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  const [page = '', section] = raw.split('/')
  return { page, section: section || null, path: raw }
}

export function navigate(path: string) {
  window.location.hash = '#/' + path.replace(/^#?\/?/, '')
}

const RouteContext = createContext<Route>({ page: '', section: null, path: '' })

export function RouteProvider({ route, children }: { route: Route; children: ReactNode }) {
  return <RouteContext.Provider value={route}>{children}</RouteContext.Provider>
}

export function useRoute() {
  return useContext(RouteContext)
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash))
  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

