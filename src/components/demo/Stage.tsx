// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 清木殇

import { motion } from 'framer-motion'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

type Props = {
  /** 设计宽度（px）。舞台按这个宽度排版，再整体缩放到容器宽度 */
  designWidth: number
  maxScale?: number
  center?: boolean
  children: ReactNode
  className?: string
}

/**
 * 动画舞台：内部用固定的“设计宽度”做绝对定位，
 * 外面按容器宽度等比缩放（手机上略缩小，桌面上放大）。
 */
export function Stage({ designWidth, maxScale = 1.25, center = true, children, className }: Props) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [m, setM] = useState({ scale: 1, height: 0, left: 0 })

  useLayoutEffect(() => {
    const el = outer.current
    const inn = inner.current
    if (!el || !inn) return
    const measure = () => {
      const w = el.clientWidth
      const scale = Math.min(maxScale, w / designWidth)
      setM({
        scale,
        height: Math.ceil(inn.offsetHeight * scale),
        left: center ? Math.max(0, (w - designWidth * scale) / 2) : 0,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    ro.observe(inn)
    return () => ro.disconnect()
  }, [designWidth, maxScale, center])

  return (
    <motion.div
      ref={outer}
      initial={false}
      animate={{ height: m.height || 'auto' }}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className={cn('relative w-full overflow-hidden', className)}
    >
      <div
        ref={inner}
        style={{
          width: designWidth,
          marginLeft: m.left,
          transform: `scale(${m.scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </motion.div>
  )
}

