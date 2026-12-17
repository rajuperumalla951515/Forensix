import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Plus, Search, ShieldCheck } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'
import { demoAuditEvents, demoEvidence } from '../data/demo'
import type { Investigation } from '../types'
import { EmptyState, PageHeader, SectionHeading, SelectField, StatusPill } from '../components/Shared'
import { Modal } from '../components/Modal'

const formatNumber = new Intl.NumberFormat('en-US')

export function OverviewPage({ investigations, onNavigate, query }: { investigations: Investigation[]; onNavigate: (page: 'investigations' | 'evidence' | 'integrity' | 'audit') => void; query: string }) {
  const active = investigations.filter((item) => item.status === 'Active').length
  const records = demoEvidence.length
  const verified = demoEvidence.filter((item) => item.integrity === 'Verified').length
  const filteredInvestigations = investigations.filter((item) => `${item.id} ${item.title} ${item.lead}`.toLowerCase().includes(query.toLowerCase())).slice(0, 4)
  const evidenceActivity = demoEvidence.slice(0, 4)

  return (
    <>
      <PageHeader eyebrow="OPERATIONS / WORKSPACE" title="Investigation overview" description="Operational status across the current demo workspace." action={<button className="button button-primary" onClick={() => onNavigate('investigations')}><Plus size={16} /> Manage investigations</button>} />
      <div className="metric-strip">
        <Metric label="Investigations" value={formatNumber.format(investigations.length)} detail={`${active} active`} icon={<Search size={17} />} onClick={() => onNavigate('investigations')} />
        <Metric label="Evidence records" value={formatNumber.format(records)} detail="Demo records only" icon={<ArrowDownRight size={17} />} onClick={() => onNavigate('evidence')} />
        <Metric label="Integrity verified" value={formatNumber.format(verified)} detail={verified ? 'Demo records only' : 'No backend results'} icon={<ShieldCheck size={17} />} onClick={() => onNavigate('integrity')} />
        <Metric label="Analysis findings" value="—" detail="Backend unavailable" icon={<ArrowUpRight size={17} />} onClick={() => onNavigate('integrity')} />
      </div>
      <div className="overview-grid">
        <section className="panel panel-main">
          <SectionHeading title="Recent investigations" detail="Demo workspace records" action={<button className="text-button" onClick={() => onNavigate('investigations')}>All investigations <ArrowRight size={14} /></button>} />
          {filteredInvestigations.length ? <InvestigationTable investigations={filteredInvestigations} /> : <EmptyState title="No matching investigations" detail="Try a different search term." />}
        </section>
        <section className="panel integrity-panel">
          <SectionHeading title="Integrity posture" detail="Verification requires a connected backend" />
          <div className="integrity-summary">
            <div className="integrity-icon"><ShieldCheck size={21} /></div>
            <div><strong>No live verification results</strong><span>Hash computation and baseline comparison are not configured.</span></div>
          </div>
          <div className="integrity-rows"><div><span>Verified</span><strong>—</strong></div><div><span>Pending verification</span><strong>{demoEvidence.filter((item) => item.integrity === 'Pending').length} <small>demo</small></strong></div><div><span>Baseline unavailable</span><strong>{demoEvidence.filter((item) => item.integrity === 'Unavailable').length} <small>demo</small></strong></div></div>
          <button className="button button-secondary button-full" onClick={() => onNavigate('integrity')}>Open integrity verification <ArrowRight size={15} /></button>
        </section>
        <section className="panel">
          <SectionHeading title="Evidence processing" detail="Intake records · demo data" action={<button className="text-button" onClick={() => onNavigate('evidence')}>View repository <ArrowRight size={14} /></button>} />
          <div className="activity-list">
            {evidenceActivity.map((item) => <div className="activity-row" key={item.id}><span className="activity-marker" /><div className="activity-text"><strong>{item.name}</strong><span>{item.id} · {item.category}</span></div><StatusPill value={item.integrity === 'Unavailable' ? 'Unavailable' : item.integrity} /></div>)}
          </div>
        </section>
        <section className="panel">
          <SectionHeading title="Audit trail" detail="Recent demo events" action={<button className="text-button" onClick={() => onNavigate('audit')}>Open audit logs <ArrowRight size={14} /></button>} />
          <div className="audit-preview">
            {demoAuditEvents.slice(0, 3).map((event) => <div className="audit-preview-row" key={`${event.time}-${event.action}`}><time>{event.time}</time><strong>{event.action}</strong><span>{event.actor} · {event.caseId}</span></div>)}
          </div>
        </section>
        <section className="panel panel-wide">
          <SectionHeading title="Analysis services" detail="No model execution is available in this workspace" />
          <div className="service-line"><span className="service-state" /><span>Feature extraction</span><strong>Not connected</strong><span className="service-separator" /><span className="service-state" /><span>Anomaly analysis</span><strong>Not connected</strong><span className="service-separator" /><span className="service-state" /><span>Explainability</span><strong>Not connected</strong></div>
        </section>
      </div>
    </>
  )
}

function Metric({ label, value, detail, icon, onClick }: { label: string; value: string; detail: string; icon: ReactNode; onClick: () => void }) {
  return <button className="metric-item" onClick={onClick}><span className="metric-top">{label}<span className="metric-icon">{icon}</span></span><strong>{value}</strong><span className="metric-detail">{detail}</span></button>
}

export function InvestigationPage({ investigations, setInvestigations, query, notify }: { investigations: Investigation[]; setInvestigations: (items: Investigation[]) => void; query: string; notify: (message: string, tone?: 'info' | 'success' | 'warning') => void }) {
  const [status, setStatus] = useState('All statuses')
  const [createOpen, setCreateOpen] = useState(false)
  const filtered = useMemo(() => investigations.filter((item) => {
    const matchesQuery = `${item.id} ${item.title} ${item.lead}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (status === 'All statuses' || item.status === status)
  }), [investigations, query, status])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = investigations.find((item) => item.id === selectedId)

  function createCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title')).trim()
    const newCase: Investigation = {
      id: `DEMO-${Date.now().toString().slice(-5)}`,
      title,
      description: String(form.get('description')).trim(),
      lead: String(form.get('lead')).trim() || 'Unassigned',
      status: 'Active',
      createdAt: new Date().toISOString().slice(0, 10),
      evidenceCount: 0,
      demo: true,
    }
    setInvestigations([newCase, ...investigations])
    setCreateOpen(false)
    notify('Demo investigation created in this session only.', 'success')
  }

  return (
    <>
      <PageHeader eyebrow="CASE MANAGEMENT" title="Investigations" description="Manage case records, review status, and access associated evidence." action={<button className="button button-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> New investigation</button>} />
      <div className="toolbar"><div className="toolbar-note"><span className="demo-tag">DEMO</span> Records are session-only and are not persisted.</div><SelectField label="Filter by status" value={status} options={['All statuses', 'Active', 'Pending review', 'Closed']} onChange={setStatus} /></div>
      <div className="panel table-panel">
        <div className="table-wrap"><table><thead><tr><th>Investigation</th><th>Lead investigator</th><th>Status</th><th>Created</th><th>Evidence</th><th aria-label="Actions" /></tr></thead><tbody>
          {filtered.map((item) => <tr key={item.id}><td><button className="table-primary" onClick={() => setSelectedId(item.id)}>{item.title}<small>{item.id}</small></button></td><td>{item.lead}</td><td><StatusPill value={item.status} /></td><td>{new Date(`${item.createdAt}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td><td>{item.evidenceCount}</td><td><button className="text-button" onClick={() => setSelectedId(item.id)}>Details <ArrowRight size={14} /></button></td></tr>)}
        </tbody></table>{filtered.length === 0 && <EmptyState title="No investigations found" detail="Adjust the search or status filter." />}</div>
        <div className="table-footer"><span>{filtered.length} of {investigations.length} demo records</span><span>Page 1 of 1</span></div>
      </div>
      {createOpen && <Modal title="Create investigation" onClose={() => setCreateOpen(false)}>
        <form className="form-body" onSubmit={createCase}>
          <div className="form-callout"><span className="demo-tag">DEMO MODE</span> This record exists in memory for this session only.</div>
          <label className="form-field"><span>Case title <b>*</b></span><input name="title" required maxLength={100} placeholder="e.g. Endpoint examination" /></label>
          <label className="form-field"><span>Description</span><textarea name="description" rows={3} maxLength={500} placeholder="Purpose and scope of examination" /></label>
          <label className="form-field"><span>Investigator assignment</span><input name="lead" maxLength={80} placeholder="Name (optional)" /></label>
          <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setCreateOpen(false)}>Cancel</button><button type="submit" className="button button-primary">Create demo record</button></div>
        </form>
      </Modal>}
      {selected && <Modal title="Investigation details" onClose={() => setSelectedId(null)}>
        <div className="details-body"><div className="detail-title"><span className="detail-id">{selected.id}</span><StatusPill value={selected.status} /></div><h3>{selected.title}</h3><p>{selected.description || 'No description provided.'}</p><dl className="detail-grid"><div><dt>Lead investigator</dt><dd>{selected.lead}</dd></div><div><dt>Created</dt><dd>{selected.createdAt}</dd></div><div><dt>Evidence records</dt><dd>{selected.evidenceCount}</dd></div><div><dt>Record type</dt><dd>Demo only · not persisted</dd></div></dl><div className="form-callout">Evidence, analysis history, and reports are not linked to this session-only record.</div></div>
      </Modal>}
    </>
  )
}

function InvestigationTable({ investigations }: { investigations: Investigation[] }) {
  return <div className="table-wrap"><table><thead><tr><th>Investigation</th><th>Lead</th><th>Status</th><th>Evidence</th></tr></thead><tbody>{investigations.map((item) => <tr key={item.id}><td><span className="table-primary">{item.title}<small>{item.id}</small></span></td><td>{item.lead}</td><td><StatusPill value={item.status} /></td><td>{item.evidenceCount}</td></tr>)}</tbody></table></div>
}
