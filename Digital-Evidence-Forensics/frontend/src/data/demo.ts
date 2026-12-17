import type { EvidenceItem, Investigation } from '../types'

export const demoInvestigations: Investigation[] = [
  {
    id: 'FX-2026-014',
    title: 'Northwind workstation review',
    description: 'Review of a workstation image and associated user documents.',
    lead: 'A. Morgan',
    status: 'Active',
    createdAt: '2026-12-12',
    evidenceCount: 3,
    demo: true,
  },
  {
    id: 'FX-2026-011',
    title: 'Archive integrity assessment',
    description: 'Preservation review of an acquired archive and transfer record.',
    lead: 'J. Patel',
    status: 'Pending review',
    createdAt: '2026-12-08',
    evidenceCount: 2,
    demo: true,
  },
  {
    id: 'FX-2026-008',
    title: 'Endpoint event-log examination',
    description: 'Timeline review of event logs supplied for examination.',
    lead: 'R. Chen',
    status: 'Closed',
    createdAt: '2026-11-29',
    evidenceCount: 4,
    demo: true,
  },
]

export const demoEvidence: EvidenceItem[] = [
  {
    id: 'EV-00841',
    name: 'workstation-image.E01',
    category: 'Disk image',
    size: 18_324_901_888,
    source: 'Acquisition station 02',
    investigationId: 'FX-2026-014',
    collectedAt: '2026-12-12T10:42:00Z',
    integrity: 'Unavailable',
    demo: true,
  },
  {
    id: 'EV-00840',
    name: 'user-documents.zip',
    category: 'Archive',
    size: 82_401_106,
    source: 'Secure transfer',
    investigationId: 'FX-2026-014',
    collectedAt: '2026-12-12T09:18:00Z',
    integrity: 'Pending',
    demo: true,
  },
  {
    id: 'EV-00839',
    name: 'transfer-manifest.csv',
    category: 'Document',
    size: 14_281,
    source: 'Case intake',
    investigationId: 'FX-2026-011',
    collectedAt: '2026-12-08T14:05:00Z',
    integrity: 'Unavailable',
    demo: true,
  },
  {
    id: 'EV-00838',
    name: 'security-events.evtx',
    category: 'System log',
    size: 7_820_114,
    source: 'Endpoint export',
    investigationId: 'FX-2026-008',
    collectedAt: '2026-11-29T11:31:00Z',
    integrity: 'Unavailable',
    demo: true,
  },
]

export const demoAuditEvents = [
  { time: '12 Dec 2026, 10:42', action: 'Evidence record added', actor: 'A. Morgan', caseId: 'FX-2026-014', detail: 'EV-00841 · workstation-image.E01' },
  { time: '12 Dec 2026, 09:18', action: 'Evidence record added', actor: 'A. Morgan', caseId: 'FX-2026-014', detail: 'EV-00840 · user-documents.zip' },
  { time: '08 Dec 2026, 14:05', action: 'Investigation created', actor: 'J. Patel', caseId: 'FX-2026-011', detail: 'Archive integrity assessment' },
  { time: '29 Nov 2026, 11:31', action: 'Evidence record added', actor: 'R. Chen', caseId: 'FX-2026-008', detail: 'EV-00838 · security-events.evtx' },
]

export const demoModeLabel = 'DEMO DATA · Not connected to a forensic backend'
