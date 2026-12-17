import { useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpDown, FileUp, Fingerprint, LockKeyhole, RefreshCw, Search, Upload, X } from 'lucide-react'
import { demoEvidence } from '../data/demo'
import type { EvidenceItem, Investigation } from '../types'
import { BackendNotice, EmptyState, PageHeader, SectionHeading, SelectField, StatusPill } from '../components/Shared'
import { Modal } from '../components/Modal'

const prettyBytes = (bytes: number) => bytes >= 1_000_000_000 ? `${(bytes / 1_000_000_000).toFixed(2)} GB` : bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(2)} MB` : `${(bytes / 1_000).toFixed(1)} KB`

export function EvidencePage({ query, investigations, notify }: { query: string; investigations: Investigation[]; notify: (message: string, tone?: 'info' | 'success' | 'warning') => void }) {
  const [records, setRecords] = useState(demoEvidence)
  const [filter, setFilter] = useState('All categories')
  const [sortBy, setSortBy] = useState<'name' | 'size' | 'collectedAt'>('collectedAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selected, setSelected] = useState<EvidenceItem | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [dragging, setDragging] = useState(false)
  const [selectedCase, setSelectedCase] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const filtered = useMemo(() => records.filter((item) => `${item.name} ${item.id} ${item.category} ${item.source}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All categories' || item.category === filter)).sort((left, right) => {
    const a = left[sortBy]
    const b = right[sortBy]
    const comparison = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))
    return sortDirection === 'asc' ? comparison : -comparison
  }), [records, query, filter, sortBy, sortDirection])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(currentPage, pageCount)
  const visibleItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const categories = ['All categories', ...Array.from(new Set(records.map((item) => item.category)))]

  function changeSort(column: 'name' | 'size' | 'collectedAt') {
    if (column === sortBy) {
      setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortDirection('asc')
    }
  }

  function sortIcon(column: 'name' | 'size' | 'collectedAt') {
    if (column !== sortBy) return <ArrowUpDown size={12} />
    return sortDirection === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
  }

  function addFiles(fileList: FileList | null) {
    if (!fileList) return
    setFiles((existing) => [...existing, ...Array.from(fileList)])
  }

  function addDemoRecords() {
    if (!files.length || !selectedCase) {
      notify('Choose at least one file and an investigation before adding demo intake records.', 'warning')
      return
    }
    const added = files.map((file, index): EvidenceItem => ({
      id: `DEMO-${Date.now().toString().slice(-5)}${index + 1}`,
      name: file.name,
      category: file.type.startsWith('image/') ? 'Image' : file.type.startsWith('video/') ? 'Video' : file.type.includes('zip') ? 'Archive' : file.type.startsWith('text/') || file.type.includes('pdf') ? 'Document' : 'Other',
      size: file.size,
      source: 'Local file selection',
      investigationId: selectedCase,
      collectedAt: new Date().toISOString(),
      integrity: 'Unavailable',
      demo: true,
    }))
    setRecords((current) => [...added, ...current])
    setFiles([])
    setSelectedCase('')
    if (inputRef.current) inputRef.current.value = ''
    notify(`${added.length} demo intake record${added.length === 1 ? '' : 's'} added in memory. Files were not uploaded.`, 'success')
  }

  return (
    <>
      <PageHeader eyebrow="EVIDENCE MANAGEMENT" title="Evidence repository" description="Review evidence intake records and prepare local file selections for a connected ingestion workflow." />
      <BackendNotice feature="Evidence upload" />
      <div className="evidence-layout">
        <section className="panel intake-panel">
          <SectionHeading title="Evidence intake" detail="Files remain on this device; no upload endpoint is configured." />
          <div className={`drop-zone ${dragging ? 'drop-zone-active' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files) }}>
            <div className="drop-icon"><FileUp size={21} /></div><strong>Drop evidence files here</strong><span>or select files from your device. Selection does not upload data.</span>
            <button type="button" className="button button-secondary" onClick={() => inputRef.current?.click()}><Upload size={15} /> Select files</button>
            <input ref={inputRef} type="file" multiple hidden onChange={(event) => addFiles(event.target.files)} />
          </div>
          {files.length > 0 && <div className="selected-files"><div className="selected-files-heading"><strong>Selected locally</strong><button className="text-button danger-text" onClick={() => { setFiles([]); if (inputRef.current) inputRef.current.value = '' }}>Clear selection</button></div>{files.map((file, index) => <div className="selected-file" key={`${file.name}-${index}`}><span>{file.name}</span><small>{prettyBytes(file.size)}</small><button aria-label={`Remove ${file.name}`} className="icon-button" onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X size={15} /></button></div>)}
            <label className="form-field compact-field"><span>Associate with investigation</span><select value={selectedCase} onChange={(event) => setSelectedCase(event.target.value)}><option value="">Select a demo case</option>{investigations.map((item) => <option value={item.id} key={item.id}>{item.id} · {item.title}</option>)}</select></label>
            <button className="button button-primary button-full" onClick={addDemoRecords}>Add demo intake record</button>
          </div>}
        </section>
        <section className="panel intake-guidance"><SectionHeading title="Collection handling" /><div className="guidance-row"><LockKeyhole size={17} /><div><strong>Local-only selection</strong><span>No bytes leave your device in this demo.</span></div></div><div className="guidance-row"><Fingerprint size={17} /><div><strong>Hash not calculated</strong><span>Integrity values require a trusted backend workflow.</span></div></div><div className="guidance-row"><RefreshCw size={17} /><div><strong>Chain of custody</strong><span>No signed custody events are recorded.</span></div></div></section>
      </div>
      <section className="panel table-panel evidence-table-panel">
        <SectionHeading title="Evidence records" detail={`${filtered.length} visible · demo data`} />
        <div className="table-toolbar"><div className="toolbar-inline"><Search size={15} /><span>Global search filters records</span></div><SelectField label="Filter by category" value={filter} options={categories} onChange={(value) => { setFilter(value); setCurrentPage(1) }} /></div>
        <div className="table-wrap"><table><thead><tr><th><button className="sort-button" onClick={() => changeSort('name')}>Evidence item {sortIcon('name')}</button></th><th>Category</th><th><button className="sort-button" onClick={() => changeSort('size')}>Size {sortIcon('size')}</button></th><th>Source</th><th>Investigation</th><th><button className="sort-button" onClick={() => changeSort('collectedAt')}>Intake time {sortIcon('collectedAt')}</button></th><th>Integrity</th></tr></thead><tbody>{visibleItems.map((item) => <tr key={item.id}><td><button className="table-primary" onClick={() => setSelected(item)}>{item.name}<small>{item.id}</small></button></td><td>{item.category}</td><td>{prettyBytes(item.size)}</td><td>{item.source}</td><td>{item.investigationId}</td><td>{new Date(item.collectedAt).toLocaleString()}</td><td><StatusPill value={item.integrity} /></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No evidence records found" detail="Adjust the search or category filter." />}</div>
        <div className="table-footer"><span>Showing {filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length} filtered · {records.length} total</span><div className="pagination"><label><span>Rows</span><select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setCurrentPage(1) }}><option value={5}>5</option><option value={10}>10</option><option value={25}>25</option></select></label><button className="button button-secondary" disabled={safePage <= 1} onClick={() => setCurrentPage(safePage - 1)}>Previous</button><span>Page {safePage} of {pageCount}</span><button className="button button-secondary" disabled={safePage >= pageCount} onClick={() => setCurrentPage(safePage + 1)}>Next</button></div></div>
      </section>
      {selected && <Modal title="Evidence record" onClose={() => setSelected(null)}><div className="details-body"><span className="detail-id">{selected.id}</span><h3>{selected.name}</h3><div className="hash-unavailable"><Fingerprint size={19} /><div><strong>Cryptographic hash unavailable</strong><span>No original hash or computed hash is stored for this record.</span></div></div><dl className="detail-grid"><div><dt>Category</dt><dd>{selected.category}</dd></div><div><dt>File size</dt><dd>{prettyBytes(selected.size)}</dd></div><div><dt>Source</dt><dd>{selected.source}</dd></div><div><dt>Investigation</dt><dd>{selected.investigationId}</dd></div><div><dt>Intake timestamp</dt><dd>{new Date(selected.collectedAt).toLocaleString()}</dd></div><div><dt>Integrity</dt><dd><StatusPill value={selected.integrity} /></dd></div></dl><div className="form-callout">Demo metadata only. File content and forensic processing history are not available.</div></div></Modal>}
    </>
  )
}

export function IntegrityPage({ query }: { query: string }) {
  const [selected, setSelected] = useState('')
  const evidence = demoEvidence.filter((item) => `${item.name} ${item.id}`.toLowerCase().includes(query.toLowerCase()))
  const current = demoEvidence.find((item) => item.id === selected)
  return (
    <>
      <PageHeader eyebrow="CRYPTOGRAPHIC VERIFICATION" title="Integrity verification" description="Compare acquired evidence against a trusted baseline using a verified backend workflow." />
      <BackendNotice feature="Integrity verification" />
      <section className="panel verification-panel">
        <div className="verification-controls"><label className="form-field"><span>Evidence record</span><select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Select evidence to inspect</option>{evidence.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.name}</option>)}</select></label><button className="button button-secondary" disabled><Fingerprint size={15} /> Run verification</button></div>
        {current ? <div className="hash-report"><div className="hash-summary"><StatusPill value={current.integrity === 'Unavailable' ? 'Baseline Unavailable' : 'Verification Pending'} /><span>Evidence identifier: <strong>{current.id}</strong></span></div><div className="hash-grid"><HashValue label="Original baseline · SHA-256" value="Not available" /><HashValue label="Current computed · SHA-256" value="Not calculated" /><HashValue label="SHA-3" value="Not configured" /><HashValue label="Verification timestamp" value="Not recorded" /></div><div className="verification-empty"><Fingerprint size={22} /><div><strong>Comparison not performed</strong><span>Neither baseline nor current hash is available. The disabled action reflects the absent verification API.</span></div></div></div> : <EmptyState title="Select an evidence record" detail="Hash details will appear here only when recorded by a trusted verification process." />}
      </section>
    </>
  )
}

function HashValue({ label, value }: { label: string; value: string }) {
  return <div className="hash-value"><span>{label}</span><code>{value}</code></div>
}

export function FeaturesPage({ query }: { query: string }) {
  const visible = demoEvidence.filter((item) => `${item.name} ${item.id}`.toLowerCase().includes(query.toLowerCase()))
  const [selected, setSelected] = useState('')
  const current = visible.find((item) => item.id === selected)
  return (
    <>
      <PageHeader eyebrow="TECHNICAL EXAMINATION" title="Feature extraction" description="Inspect extracted file properties and forensic features when a supported analysis service is connected." />
      <BackendNotice feature="Feature extraction" />
      <div className="feature-layout">
        <section className="panel feature-select-panel"><SectionHeading title="Evidence records" detail="Demo records" /><div className="feature-list">{visible.map((item) => <button key={item.id} className={`feature-list-item ${selected === item.id ? 'selected' : ''}`} onClick={() => setSelected(item.id)}><span className="feature-file-icon"><ArrowDownToLine size={16} /></span><span><strong>{item.name}</strong><small>{item.id} · {item.category}</small></span></button>)}</div></section>
        <section className="panel feature-details"><SectionHeading title={current ? current.name : 'Extracted properties'} detail={current?.id} />{current ? <><div className="feature-props"><Property name="File name" value={current.name} /><Property name="File extension" value={current.name.includes('.') ? `.${current.name.split('.').pop()}` : 'Unknown'} /><Property name="File size" value={prettyBytes(current.size)} /><Property name="MIME type" value="Not determined" /><Property name="Evidence source" value={current.source} /><Property name="Collected at" value={new Date(current.collectedAt).toLocaleString()} /></div><div className="feature-empty"><LockKeyhole size={18} /><div><strong>No extracted feature output</strong><span>Metadata above comes from the demo record only. Timestamps, behavioral features, and extracted values are not available.</span></div></div></> : <EmptyState title="Choose an evidence record" detail="Available metadata and extracted output will be displayed here." />}</section>
      </div>
    </>
  )
}

function Property({ name, value }: { name: string; value: string }) {
  return <div className="property-row"><span>{name}</span><strong>{value}</strong></div>
}
