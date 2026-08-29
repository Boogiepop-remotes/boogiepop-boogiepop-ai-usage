import type { ReactNode } from 'react'
import { Text } from '../ui'

export function PageHeader({ title, actions }: { title: string; actions: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Text as="h1" className="text-2xl font-semibold text-bp-body">{title}</Text>
      {actions}
    </div>
  )
}
