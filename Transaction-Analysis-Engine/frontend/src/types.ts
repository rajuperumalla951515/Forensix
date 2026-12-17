export type PageId =
  | 'overview'
  | 'investigations'
  | 'evidence'
  | 'integrity'
  | 'features'
  | 'analysis'
  | 'explainability'
  | 'reports'
  | 'audit'
  | 'settings'

export type InvestigationStatus = 'Active' | 'Pending review' | 'Closed'

export interface Investigation {
  id: string
  title: string
  description: string
  lead: string
  status: InvestigationStatus
  createdAt: string
  evidenceCount: number
  demo: true
}

export interface EvidenceItem {
  id: string
  name: string
  category: string
  size: number
  source: string
  investigationId: string
  collectedAt: string
  integrity: 'Verified' | 'Pending' | 'Unavailable'
  hash?: string
  demo: true
}

export interface Notice {
  id: number
  message: string
  tone: 'info' | 'success' | 'warning'
}
