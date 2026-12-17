import { useMemo, useState } from 'react'
import { BarChart3, Download, FileText, Info, ShieldAlert, Sparkles } from 'lucide-react'
import { demoAuditEvents, demoEvidence } from '../data/demo'
import type { Investigation } from '../types'
import { BackendNotice, EmptyState, PageHeader, SectionHeading, SelectField, StatusPill } from '../components/Shared'
import { Modal } from '../components/Modal'

export function AnalysisPage({ query }: { query: string }) {
  const [selected, setSelected] = useState('')
  const visible = demoEvidence.filter((item) => `${item.id} ${item.name}`.toLowerCase().includes(query.toLowerCase()))
  const current = visible.find((item) => item.id === selected)
  return (
    <>
      <PageHeader eyebrow="MODEL-ASSISTED REVIEW" title="ML anomaly analysis" description="Review model output as an investigative lead—not as a confirmed forensic finding." />
      <BackendNotice feature="Anomaly analysis" />
      <div className="analysis-toolbar"><label className="form-field"><span>Evidence record</span><select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Select evidence</option>{visible.map((item) => <option value={item.id} key={item.id}>{item.id} · {item.name}</option>)}</select></label><button className="button button-secondary" disabled><BarChart3 size={15} /> Run analysis</button></div>
      {current ? <div className="analysis-results">
        <section className="panel analysis-result-head"><div className="result-symbol"><ShieldAlert size={20} /></div><div><span className="eyebrow">MODEL OUTPUT</span><h2>No prediction available</h2><p>{current.id} · {current.name}</p></div><StatusPill value="Not analyzed" /></section>
        <section className="panel"><SectionHeading title="Prediction details" /><div className="analysis-metrics"><div><span>Anomaly score</span><strong>—</strong></div><div><span>Risk classification</span><strong>—</strong></div><div><span>Confidence</span><strong>—</strong></div><div><span>Model version</span><strong>—</strong></div></div><div className="analysis-empty"><Info size={17} /><span>No model has run. Scores, classifications, confidence, and suspicious patterns are intentionally not fabricated.</span></div></section>
        <section className="panel"><SectionHeading title="Observed patterns" detail="Backend-generated results only" /><EmptyState title="No detected patterns" detail="Analysis has not been executed for this evidence." /></section>
      </div> : <section className="panel analysis-empty-panel"><EmptyState title="Select evidence to review" detail="Only actual backend model output will be displayed here." /></section>}
    </>
  )
}

export function ExplainabilityPage({ query }: { query: string }) {
  const [selected, setSelected] = useState('')
  const visible = demoEvidence.filter((item) => `${item.id} ${item.name}`.toLowerCase().includes(query.toLowerCase()))
  const current = visible.find((item) => item.id === selected)
  return (
    <>
      <PageHeader eyebrow="MODEL INTERPRETATION" title="Explainable AI" description="Understand the evidence behind a model prediction through attributable feature contributions." />
      <BackendNotice feature="Explainability output" />
      <div className="analysis-toolbar"><label className="form-field"><span>Evidence record</span><select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Select evidence</option>{visible.map((item) => <option value={item.id} key={item.id}>{item.id} · {item.name}</option>)}</select></label></div>
      {current ? <section className="panel xai-panel"><SectionHeading title="Prediction explanation" detail={`${current.id} · ${current.name}`} /><div className="xai-placeholder"><div className="xai-mark"><Sparkles size={19} /></div><h2>No prediction to explain</h2><p>Feature contributions can only be shown when a connected model returns a prediction with attribution data.</p><div className="xai-empty-points"><span>Prediction <b>Not available</b></span><span>Risk score <b>Not available</b></span><span>Model confidence <b>Not available</b></span><span>SHAP values <b>Not available</b></span></div></div></section> : <section className="panel xai-panel"><EmptyState title="Select evidence" detail="Model prediction and attribution values will be shown only when provided by a backend service." /></section>}
    </>
  )
}

export function ReportsPage({ investigations }: { investigations: Investigation[] }) {
  const [selectedCase, setSelectedCase] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const selected = investigations.find((item) => item.id === selectedCase)
  const reportMarkup = selected ? `<!doctype html><html lang="en"><meta charset="utf-8"><title>ForensiX demo report</title><body style="font:15px Arial,sans-serif;max-width:820px;margin:48px auto;color:#202b35;line-height:1.55"><p style="color:#a44920;font-weight:bold">DEMO PREVIEW — NOT A FORENSIC REPORT</p><h1>Digital Evidence Examination</h1><p>Investigation: ${escapeHtml(selected.title)} (${escapeHtml(selected.id)})</p><p>Status: ${escapeHtml(selected.status)}</p><p>Evidence records: ${selected.evidenceCount}</p><p>This locally generated preview contains demo-only case metadata. No integrity verification, machine learning analysis, explainability output, or chain-of-custody data was supplied.</p><hr><small>Generated in the browser · no backend report service connected</small></body></html>` : ''

  function downloadPreview() {
    if (!reportMarkup) return
    const url = URL.createObjectURL(new Blob([reportMarkup], { type: 'text/html;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${selected?.id}-demo-preview.html`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <PageHeader eyebrow="DOCUMENT CONTROL" title="Forensic reports" description="Generate and review examination documents from a connected reporting service." />
      <BackendNotice feature="Forensic report generation" />
      <div className="report-layout">
        <section className="panel report-generator"><SectionHeading title="Report preview" detail="Client-generated HTML preview only" /><label className="form-field"><span>Investigation</span><select value={selectedCase} onChange={(event) => setSelectedCase(event.target.value)}><option value="">Select investigation</option>{investigations.map((item) => <option value={item.id} key={item.id}>{item.id} · {item.title}</option>)}</select></label><div className="report-note"><FileText size={17} /><span>Preview includes only demo case metadata. It is not a signed, complete, or court-ready report.</span></div><button className="button button-primary button-full" disabled={!selected} onClick={() => setPreviewOpen(true)}><FileText size={15} /> View demo HTML preview</button></section>
        <section className="panel report-history"><SectionHeading title="Report history" detail="No backend reports" /><EmptyState title="No report history available" detail="Reports generated by a service will appear here with status, timestamp, and download access." /></section>
      </div>
      {previewOpen && selected && <Modal title="Demo report preview" size="wide" onClose={() => setPreviewOpen(false)}><div className="preview-toolbar"><span className="demo-tag">DEMO PREVIEW</span><button className="button button-secondary" onClick={downloadPreview}><Download size={15} /> Download HTML</button></div><iframe title="Demo report preview" className="report-frame" srcDoc={reportMarkup} sandbox="" /></Modal>}
    </>
  )
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!)
}

export function AuditPage({ query }: { query: string }) {
  const [type, setType] = useState('All event types')
  const eventTypes = ['All event types', ...Array.from(new Set(demoAuditEvents.map((event) => event.action)))]
  const filtered = useMemo(() => demoAuditEvents.filter((event) => `${event.action} ${event.actor} ${event.caseId} ${event.detail} ${event.time}`.toLowerCase().includes(query.toLowerCase()) && (type === 'All event types' || event.action === type)), [query, type])
  return (
    <>
      <PageHeader eyebrow="TRACEABILITY" title="Audit logs" description="Review recorded activity for provenance and accountability. Demo events are not an authoritative audit trail." />
      <div className="audit-warning"><Info size={16} /><span>Demo events below are static examples; no authenticated user actions are being audited.</span></div>
      <section className="panel table-panel">
        <div className="audit-filters"><SectionHeading title="Activity records" detail={`${filtered.length} demo events`} /><SelectField label="Filter by event type" value={type} options={eventTypes} onChange={setType} /></div>
        <div className="table-wrap"><table><thead><tr><th>Timestamp</th><th>Event</th><th>Actor</th><th>Investigation</th><th>Details</th></tr></thead><tbody>{filtered.map((event) => <tr key={`${event.time}-${event.action}`}><td>{event.time}</td><td><span className="audit-event">{event.action}</span></td><td>{event.actor}</td><td>{event.caseId}</td><td>{event.detail}</td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No matching events" detail="Adjust the search or event filter." />}</div>
        <div className="table-footer"><span>{filtered.length} of {demoAuditEvents.length} demo events</span><span>Authoritative immutable audit: unavailable</span></div>
      </section>
    </>
  )
}

export function SettingsPage({ density, setDensity }: { density: 'comfortable' | 'compact'; setDensity: (value: 'comfortable' | 'compact') => void }) {
  return (
    <>
      <PageHeader eyebrow="ACCOUNT & PREFERENCES" title="Settings" description="Session details and display preferences for this local demo workstation." />
      <div className="settings-layout">
        <section className="panel settings-panel"><SectionHeading title="User profile" detail="No identity provider configured" /><div className="profile-block"><div className="avatar avatar-large">FX</div><div><strong>Local demo user</strong><span>Unauthenticated session</span></div></div><dl className="settings-list"><div><dt>Account</dt><dd>Not connected</dd></div><div><dt>Assigned role</dt><dd>Not provided by backend</dd></div><div><dt>Authentication</dt><dd><StatusPill value="Not configured" /></dd></div><div><dt>Session storage</dt><dd>In-memory only</dd></div></dl></section>
        <section className="panel settings-panel"><SectionHeading title="Display preferences" detail="Applied across repository tables" /><label className="form-field"><span>Table density</span><select value={density} onChange={(event) => setDensity(event.target.value as 'comfortable' | 'compact')}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label><div className="settings-hint">Preference applies to the current session and is not saved to an account.</div></section>
      </div>
    </>
  )
}
