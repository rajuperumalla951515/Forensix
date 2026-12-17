import type { ReactNode } from 'react'
import { AlertCircle, Check, ChevronDown, FileSearch, Search } from 'lucide-react'

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  )
}

export function SectionHeading({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {detail && <span>{detail}</span>}
      </div>
      {action}
    </div>
  )
}

export function StatusPill({ value }: { value: string }) {
  const normalized = value.toLowerCase()
  const tone = normalized.includes('verified') || normalized === 'active' || normalized === 'complete'
    ? 'green'
    : normalized.includes('compromised') || normalized.includes('critical')
      ? 'red'
      : normalized.includes('pending') || normalized.includes('review') || normalized.includes('suspicious')
        ? 'amber'
        : 'muted'
  return <span className={`status-pill status-${tone}`}><span className="status-dot" />{value}</span>
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="empty-state">
      <FileSearch size={22} strokeWidth={1.6} />
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  )
}

export function BackendNotice({ feature }: { feature: string }) {
  return (
    <div className="backend-notice" role="status">
      <AlertCircle size={17} />
      <div><strong>{feature} is unavailable.</strong><span> No backend API is present in this workspace; no forensic operation has been run.</span></div>
    </div>
  )
}

export function SearchField({ value, onChange, placeholder = 'Filter records' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return (
    <label className="field-search">
      <Search size={15} />
      <input aria-label={placeholder} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className="select-field">
      <span className="sr-only">{label}</span>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      <ChevronDown size={14} />
    </label>
  )
}

export function CheckMark() {
  return <Check size={14} aria-hidden="true" />
}
