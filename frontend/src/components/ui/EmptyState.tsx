import type { ReactNode } from 'react'

export function EmptyState({
  title,
  body,
  action,
  eyebrow,
}: {
  title: string
  body?: string
  action?: ReactNode
  eyebrow?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-line bg-paper px-6 py-16 text-center">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h3 className="display-md max-w-md">{title}</h3>
      {body && <p className="mt-3 max-w-sm text-[14px] text-muted">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
