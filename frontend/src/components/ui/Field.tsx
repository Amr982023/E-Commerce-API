import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface WrapProps {
  label?: string
  hint?: string
  error?: string | null
  children: (id: string) => ReactNode
  className?: string
}

function Wrapper({ label, hint, error, children, className = '' }: WrapProps) {
  const id = useId()
  return (
    <div className={className}>
      {label && (
        <label className="label" htmlFor={id}>
          {label}
        </label>
      )}
      {children(id)}
      {error ? (
        <p className="mt-1 text-[12px] text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-[12px] text-muted-light">{hint}</p>
      ) : null}
    </div>
  )
}

type FieldProps = Omit<WrapProps, 'children'>

export function Input({ label, hint, error, className, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Wrapper label={label} hint={hint} error={error} className={className}>
      {(id) => <input id={id} className="field" {...rest} />}
    </Wrapper>
  )
}

export function Textarea({
  label,
  hint,
  error,
  className,
  ...rest
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Wrapper label={label} hint={hint} error={error} className={className}>
      {(id) => <textarea id={id} className="field min-h-24 resize-y" {...rest} />}
    </Wrapper>
  )
}

export function Select({
  label,
  hint,
  error,
  className,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Wrapper label={label} hint={hint} error={error} className={className}>
      {(id) => (
        <select id={id} className="field appearance-none bg-[length:12px] pr-8" {...rest}>
          {children}
        </select>
      )}
    </Wrapper>
  )
}

export function Checkbox({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-ink-soft">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 shrink-0 appearance-none border border-line-strong checked:border-ink checked:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
      />
      <span>{label}</span>
    </label>
  )
}
