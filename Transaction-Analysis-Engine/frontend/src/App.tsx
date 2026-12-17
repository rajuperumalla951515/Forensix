import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, Archive, Bell, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, FileText, FolderKanban, Gauge, HelpCircle, LogOut, Menu, Search, Settings, Shield, ShieldAlert, ShieldCheck, SlidersHorizontal, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { demoInvestigations, demoModeLabel } from './data/demo'
import { apiConfiguration } from './services/api'
import type { Notice, PageId } from './types'
import { OverviewPage, InvestigationPage } from './pages/OperationsPages'
import { EvidencePage, FeaturesPage, IntegrityPage } from './pages/EvidencePages'
import { AnalysisPage, AuditPage, ExplainabilityPage, ReportsPage, SettingsPage } from './pages/IntelligencePages'

interface NavigationItem {
  id: PageId
  label: string
  icon: LucideIcon
  section: 'WORKSPACE' | 'ANALYSIS' | 'GOVERNANCE'
}

const navigation: NavigationItem[] = [
  { id: 'overview', label: 'Overview', icon: Gauge, section: 'WORKSPACE' },
  { id: 'investigations', label: 'Investigations', icon: FolderKanban, section: 'WORKSPACE' },
  { id: 'evidence', label: 'Evidence repository', icon: Archive, section: 'WORKSPACE' },
  { id: 'integrity', label: 'Integrity verification', icon: ShieldCheck, section: 'ANALYSIS' },
  { id: 'features', label: 'Feature extraction', icon: SlidersHorizontal, section: 'ANALYSIS' },
  { id: 'analysis', label: 'ML analysis', icon: Activity, section: 'ANALYSIS' },
  { id: 'explainability', label: 'Explainable AI', icon: ShieldAlert, section: 'ANALYSIS' },
  { id: 'reports', label: 'Forensic reports', icon: FileText, section: 'GOVERNANCE' },
  { id: 'audit', label: 'Audit logs', icon: ClipboardList, section: 'GOVERNANCE' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'GOVERNANCE' },
]

const titles: Record<PageId, string> = {
  overview: 'Investigation overview',
  investigations: 'Investigations',
  evidence: 'Evidence repository',
  integrity: 'Integrity verification',
  features: 'Feature extraction',
  analysis: 'ML anomaly analysis',
  explainability: 'Explainable AI',
  reports: 'Forensic reports',
  audit: 'Audit logs',
  settings: 'Settings',
}

export default function App() {
  const [page, setPage] = useState<PageId>('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [investigations, setInvestigations] = useState(demoInvestigations)
  const [notices, setNotices] = useState<Notice[]>([])
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [tableDensity, setTableDensity] = useState<'comfortable' | 'compact'>('comfortable')
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const filteredMatches = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    if (!query) return []
    return [
      ...investigations.filter((item) => `${item.id} ${item.title}`.toLowerCase().includes(query)).map((item) => ({ page: 'investigations' as PageId, title: item.title, subtitle: item.id })),
    ].slice(0, 5)
  }, [globalSearch, investigations])

  function notify(message: string, tone: Notice['tone'] = 'info') {
    const id = Date.now()
    setNotices((current) => [...current, { id, message, tone }])
    window.setTimeout(() => setNotices((current) => current.filter((notice) => notice.id !== id)), 4200)
  }

  function navigate(nextPage: PageId) {
    setPage(nextPage)
    setMobileNav(false)
    setSearchOpen(false)
    setGlobalSearch('')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function pageContent() {
    switch (page) {
      case 'overview': return <OverviewPage investigations={investigations} onNavigate={navigate} query={globalSearch} />
      case 'investigations': return <InvestigationPage investigations={investigations} setInvestigations={setInvestigations} query={globalSearch} notify={notify} />
      case 'evidence': return <EvidencePage query={globalSearch} investigations={investigations} notify={notify} />
      case 'integrity': return <IntegrityPage query={globalSearch} />
      case 'features': return <FeaturesPage query={globalSearch} />
      case 'analysis': return <AnalysisPage query={globalSearch} />
      case 'explainability': return <ExplainabilityPage query={globalSearch} />
      case 'reports': return <ReportsPage investigations={investigations} />
      case 'audit': return <AuditPage query={globalSearch} />
      case 'settings': return <SettingsPage density={tableDensity} setDensity={setTableDensity} />
    }
  }

  return (
    <div className={`app-shell density-${tableDensity}`}>
      {mobileNav && <button className="mobile-nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileNav ? 'sidebar-mobile-open' : ''}`}>
        <div className="brand-row"><div className="brand-symbol"><Shield size={20} strokeWidth={2.2} /></div>{!collapsed && <div className="brand-name"><strong>ForensiX</strong><span>INVESTIGATION SYSTEM</span></div>}<button className="sidebar-collapse icon-button" title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</button></div>
        <div className="workspace-select"><div className="workspace-mark">DF</div>{!collapsed && <div><strong>Forensic lab</strong><span>Local workspace</span></div>}{!collapsed && <ChevronDown size={14} />}</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {(['WORKSPACE', 'ANALYSIS', 'GOVERNANCE'] as const).map((section) => <div className="nav-section" key={section}><span className="nav-section-label">{!collapsed ? section : '·'}</span>{navigation.filter((item) => item.section === section).map((item) => <button key={item.id} title={collapsed ? item.label : undefined} aria-current={page === item.id ? 'page' : undefined} className={`nav-item ${page === item.id ? 'nav-item-active' : ''}`} onClick={() => navigate(item.id)}><item.icon size={17} strokeWidth={1.8} /><span>{item.label}</span></button>)}</div>)}
        </nav>
        <div className="sidebar-bottom"><button className="nav-item support-item" onClick={() => notify('Support is unavailable in this offline demo.', 'info')}><HelpCircle size={17} /><span>Help & support</span></button><div className="sidebar-user"><div className="avatar">FX</div>{!collapsed && <div className="sidebar-user-meta"><strong>Local demo user</strong><span>Unauthenticated</span></div>}</div><div className="logout-row"><LogOut size={15} />{!collapsed && <span>No sign-in session</span>}</div></div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={19} /></button><div className="breadcrumb"><span>ForensiX</span><span className="breadcrumb-divider">/</span><strong>{titles[page]}</strong></div></div>
          <div className="topbar-right">
            <div className={`global-search ${searchOpen ? 'global-search-open' : ''}`}><Search size={16} /><input ref={searchInputRef} value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') { setSearchOpen(false); setGlobalSearch('') } }} placeholder="Search investigations..." aria-label="Search investigations" /><kbd>⌘ K</kbd>{searchOpen && globalSearch && <button className="icon-button search-clear" aria-label="Clear search" onClick={() => setGlobalSearch('')}><X size={14} /></button>}{searchOpen && filteredMatches.length > 0 && <div className="search-results">{filteredMatches.map((item) => <button key={item.subtitle} onClick={() => navigate(item.page)}><Search size={14} /><span><strong>{item.title}</strong><small>{item.subtitle}</small></span></button>)}</div>}</div>
            <span className="system-status"><i />{apiConfiguration.configured ? 'API configured' : 'Offline demo'}</span>
            <div className="topbar-popover-wrap"><button className={`icon-button topbar-action ${notificationOpen ? 'button-active' : ''}`} aria-label="Notifications" onClick={() => { setNotificationOpen(!notificationOpen); setProfileOpen(false) }}><Bell size={17} /></button>{notificationOpen && <div className="popover"><strong>Notifications</strong><p><span className="popover-dot" />Backend services are not configured.</p><p><span className="popover-dot" />Demo records are not persisted.</p></div>}</div>
            <div className="topbar-popover-wrap"><button className="profile-button" onClick={() => { setProfileOpen(!profileOpen); setNotificationOpen(false) }}><span className="avatar">FX</span><span className="profile-label"><strong>Demo user</strong><small>Unauthenticated</small></span><ChevronDown size={14} /></button>{profileOpen && <div className="popover profile-popover"><strong>Local demo session</strong><p>Identity and role are not supplied by an authentication service.</p><button className="text-button" onClick={() => { setProfileOpen(false); navigate('settings') }}>Account settings <ChevronRight size={14} /></button></div>}</div>
          </div>
        </header>
        <main className="content-area">
          <div className="environment-banner"><span className="environment-indicator" /><strong>{demoModeLabel}</strong><span className="environment-separator" />{apiConfiguration.configured ? 'API URL configured; no verified endpoint contract is available.' : 'No API configured. Forensic operations are disabled.'}</div>
          {pageContent()}
          <footer className="app-footer"><span>ForensiX · Evidence handling workspace</span><span>Demo build 0.1.0</span></footer>
        </main>
      </div>
      <div className="toast-stack" aria-live="polite">{notices.map((notice) => <div className={`toast toast-${notice.tone}`} key={notice.id}><span>{notice.message}</span><button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotices((current) => current.filter((item) => item.id !== notice.id))}><X size={15} /></button></div>)}</div>
    </div>
  )
}
