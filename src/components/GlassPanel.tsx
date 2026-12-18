import type { ElementType, HTMLAttributes, ReactNode } from 'react'

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  children: ReactNode
}

/** Panel de cristal (liquid glass). Solo para paneles y barras, no para listas largas. */
export function GlassPanel({ as: Tag = 'div', className = '', children, ...rest }: Props) {
  return (
    <Tag className={`glass rounded-panel p-5 sm:p-6 ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
