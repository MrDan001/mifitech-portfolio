'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import styles from './builder.module.css';

type MediaAsset = { name:string; path:string; url:string; size:number|null; contentType:string|null; siteId:string; siteName:string; slug:string };

type Site = {
  id: string;
  name: string;
  slug: string;
  industry: string;
  status: string;
  created_at?: string;
  updated_at?: string;
  settings?: any;
};

const navigation = [
  { label: 'Overview', key: 'overview' },
  { label: 'My websites', key: 'websites' },
  { label: 'Analytics', key: 'analytics' },
  { label: 'Leads & enquiries', key: 'leads' },
  { label: 'Media library', key: 'media' },
  { label: 'Domains', key: 'domains' },
  { label: 'Billing', key: 'billing' },
];

const comingSoon: Record<string, { title: string; description: string }> = {
  analytics: { title: 'Website analytics', description: 'Visitor insights and traffic reports will appear here when analytics tracking is connected to your website.' },
  leads: { title: 'Leads & enquiries', description: 'Enquiries submitted through your published websites will be organised here once the enquiry inbox is enabled.' },
  media: { title: 'Media library', description: 'Your images, documents and other website assets will be available in one place when media management is enabled.' },
  domains: { title: 'Domains', description: 'Connect and manage a custom domain for your website. Domain management is not yet available in this workspace.' },
  billing: { title: 'Billing & plans', description: 'Your plan, invoices and payment history will be shown here when online billing is enabled.' },
};

const HEX = /^#[0-9a-fA-F]{6}$/;
function siteColors(settings: any) {
  const t = { ...(settings?.theme || {}), ...(settings?.design || {}) };
  const ok = (v: unknown, d: string) => (typeof v === 'string' && HEX.test(v) ? v : d);
  return { primary: ok(t.primary, '#20251e'), accent: ok(t.accent, '#e8a33d') };
}

function formatDate(value?: string) {
  if (!value) return 'Not yet updated';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function DashboardExperience() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [active, setActive] = useState('overview');
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [sitePendingDelete, setSitePendingDelete] = useState<Site | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaError, setMediaError] = useState('');

  useEffect(() => {
    if (!sitePendingDelete) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !deleting) setSitePendingDelete(null);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sitePendingDelete, deleting]);

  useEffect(() => {
    let mounted = true;
    fetch('/api/builder/sites')
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load your websites.');
        if (mounted) setSites(Array.isArray(data) ? data : []);
      })
      .catch(error => { if (mounted) setError(error.message || 'Could not load your workspace.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (active !== 'media' || loading) return;
    let mounted = true;
    setMediaLoading(true);
    setMediaError('');
    Promise.all(sites.map(async site => {
      const response = await fetch('/api/builder/sites/' + site.id + '/media');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load media for ' + site.name + '.');
      return (Array.isArray(data.items) ? data.items : []).map((item: any) => ({ ...item, siteId: site.id, siteName: site.name, slug: site.slug }));
    })).then(groups => { if (mounted) setMediaAssets(groups.flat()); })
      .catch(error => { if (mounted) setMediaError(error instanceof Error ? error.message : 'Could not load your media library.'); })
      .finally(() => { if (mounted) setMediaLoading(false); });
    return () => { mounted = false; };
  }, [active, loading, sites]);

  const published = sites.filter(site => site.status === 'published').length;
  const drafts = sites.length - published;
  const latestUpdate = useMemo(() => {
    const dates = sites.map(site => site.updated_at || site.created_at).filter(Boolean) as string[];
    return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];
  }, [sites]);
  const filteredSites = sites.filter(site => [site.name, site.slug, site.industry, site.status].join(' ').toLowerCase().includes(search.toLowerCase()));

  function requestDeleteSite(site: Site) {
    setDeleteError('');
    setSitePendingDelete(site);
  }

  async function confirmDeleteSite() {
    if (!sitePendingDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const response = await fetch(`/api/builder/sites/${sitePendingDelete.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not delete this website.');
      setSites(current => current.filter(item => item.id !== sitePendingDelete.id));
      setSitePendingDelete(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete this website. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  async function logout() {
    await fetch('/api/builder/auth/logout', { method: 'POST' });
    window.location.href = '/builder/login';
  }

  function selectSection(key: string) {
    setActive(key);
    setSearch('');
    setMenuOpen(false);
  }

  return (
    <main className={styles.dashboardShell}>
      <aside className={`${styles.dashboardSidebar} ${menuOpen ? styles.dashboardSidebarOpen : ''} `}>
        <Link href="/website-builder" className={styles.dashboardBrand}>Mifi<span>Tech</span><small>BUILDER</small></Link>
        <div className={styles.workspaceLabel}>WORKSPACE</div>
        <nav className={styles.dashboardNav} aria-label="Dashboard navigation">
          {navigation.map(item => (
            <button key={item.key} className={active === item.key ? styles.dashboardNavActive : ''} onClick={() => selectSection(item.key)}>
              {item.label}
              {item.key === 'websites' && sites.length > 0 && <small>{sites.length}</small>}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <Link href="/#contact" className={styles.sidebarHelp}><b>Need a hand?</b><small>Get help with your website</small></Link>
          <Link href="/builder/billing" className={styles.dashboardNavButton}>Billing</Link><button className={styles.dashboardNavButton} onClick={() => selectSection('settings')}>Account settings</button>
          <button className={styles.dashboardNavButton} onClick={logout}>Sign out</button>
          <div className={styles.sidebarBrandNote}>Made for growing businesses.<br /><b>Powered by MifiTech.</b></div>
        </div>
      </aside>

      <section className={styles.dashboardMain}>
        <header className={styles.dashboardTopbar}>
          <button type="button" className={styles.dashboardMenuButton} aria-label={menuOpen ? "Close dashboard menu" : "Open dashboard menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}><span /><span /><span /></button>
          <div className={styles.dashboardBreadcrumb}>Workspace <span>/</span> <b>{navigation.find(item => item.key === active)?.label || (active === 'settings' ? 'Account settings' : 'Overview')}</b></div>
          <div className={styles.dashboardTopActions}>
            <label className={styles.dashboardSearch}><input value={search} onChange={event => { setSearch(event.target.value); if (active !== 'websites' && active !== 'overview') setActive('websites'); }} placeholder="Search your websites" /></label>
            <div className={styles.profileChip}><b>My workspace</b><small>Website owner</small></div>
          </div>
        </header>

        {menuOpen && <button type="button" className={styles.dashboardScrim} aria-label="Close dashboard menu" onClick={() => setMenuOpen(false)} />}

        {active === 'overview' || active === 'websites' ? (
          <div className={styles.dashboardContent}>
            <div className={styles.dashboardWelcome}>
              <div><p className={styles.dashboardEyebrow}>YOUR WORKSPACE</p><h1>{active === 'overview' ? 'Welcome back' : 'Your websites'}</h1><p>{active === 'overview' ? 'Manage your websites and keep your business up to date.' : 'Edit, review and publish your business websites.'}</p></div>
              <Link href="/builder/new" className={styles.dashboardCreateButton}>Create new website</Link>
            </div>

            {active === 'overview' && <div className={styles.dashboardStats}>
              <article><small>Total websites</small><strong>{loading ? '—' : sites.length}</strong><p>In your workspace</p></article>
              <article><small>Published</small><strong>{loading ? '—' : published}</strong><p>Live and available online</p></article>
              <article><small>Drafts</small><strong>{loading ? '—' : drafts}</strong><p>Still being worked on</p></article>
              <article><small>Last updated</small><strong className={styles.statDate}>{loading ? '—' : formatDate(latestUpdate)}</strong><p>Based on your website records</p></article>
            </div>}

            <div className={styles.dashboardSectionHeading}><div><p className={styles.dashboardEyebrow}>{active === 'overview' ? 'YOUR PROJECTS' : 'WEBSITE MANAGEMENT'}</p><h2>{active === 'overview' ? 'Recent websites' : 'All websites'} <span>{sites.length}</span></h2></div><button onClick={() => selectSection('websites')}>View all websites</button></div>

            {error && <div className={styles.dashboardError}>{error} <button onClick={() => window.location.reload()}>Try again</button></div>}
            {loading ? <div className={styles.dashboardLoading}>Loading your websites…</div> : filteredSites.length ? (
              <div className={styles.dashboardSiteGrid}>
                {filteredSites.slice(0, active === 'overview' ? 4 : undefined).map(site => (
                  <article className={styles.dashboardSiteCard} key={site.id}>
                    <div className={styles.siteBand} style={{ background: siteColors(site.settings).primary }} aria-hidden="true"><span style={{ background: siteColors(site.settings).accent }}>{(site.name.trim()[0] || 'W').toUpperCase()}</span></div>
                    <div className={styles.dashboardSiteInfo}>
                      <div className={styles.dashboardSiteMeta}><span className={site.status === 'published' ? styles.publishedPill : styles.draftPill}>{site.status === 'published' ? 'Published' : 'Draft'}</span><small>{formatDate(site.updated_at || site.created_at)}</small></div>
                      <h3>{site.name}</h3><p>{site.slug}.mifitech.top</p>
                      <div className={styles.dashboardSiteFooter}><span>{site.industry}</span><div className={styles.dashboardSiteActions}><Link href={`/builder/sites/${site.id}/editor`}>Open editor</Link><button type="button" className={styles.dashboardDeleteButton} onClick={() => requestDeleteSite(site)}>Delete</button></div></div>
                    </div>
                  </article>
                ))}
              </div>
            ) : !error ? <div className={styles.dashboardEmpty}><h3>{search ? 'No matching websites' : 'Your first website starts here'}</h3><p>{search ? 'Try another search term.' : 'Create a professional website for your business and manage it right here.'}</p>{!search && <Link href="/builder/new" className={styles.dashboardCreateButton}>Create your first website</Link>}</div> : null}

            {active === 'overview' && <div className={styles.dashboardBottomGrid}>
              <article className={styles.dashboardPanel}><div className={styles.panelHeading}><div><p className={styles.dashboardEyebrow}>QUICK ACCESS</p><h3>Common tasks</h3></div></div><div className={styles.quickActions}>
                <Link href="/builder/new"><b>Create a website</b><small>Start a new business site</small></Link>
                <button onClick={() => selectSection('websites')}><b>Manage websites</b><small>View and edit your sites</small></button>
                <button onClick={() => selectSection('domains')}><b>Custom domains</b><small>Explore domain options</small></button>
              </div></article>
              <article className={styles.dashboardPanel}><p className={styles.dashboardEyebrow}>WORKSPACE NOTE</p><h3>Your next step</h3><p className={styles.workspaceNote}>{sites.length ? 'Keep your business information fresh. Open a website to update its content, preview your changes and publish when you are ready.' : 'Start with your business name and category. MifiTech Builder will prepare an editable first draft for you.'}</p><Link href={sites.length ? `/builder/sites/${sites[0].id}/editor` : '/builder/new'} className={styles.textAction}>{sites.length ? 'Continue editing' : 'Get started'}</Link></article>
            </div>}
          </div>
        ) : active === 'media' ? (
          <div className={styles.dashboardContent}>
            <div className={styles.dashboardWelcome}><div><p className={styles.dashboardEyebrow}>YOUR ASSETS</p><h1>Media library</h1><p>Browse images uploaded to all your MifiTech websites.</p></div></div>
            <div className={styles.mediaPanel}>
              <div className={styles.mediaPanelHead}><div><h3>Website images</h3><p>Images remain organised under the website they belong to. Open a website editor to assign or manage its images.</p></div><span>{mediaAssets.length} {mediaAssets.length === 1 ? 'image' : 'images'}</span></div>
              {mediaError && <div className={styles.dashboardError} role="alert">{mediaError} <button type="button" onClick={() => setActive('overview')}>Close</button></div>}
              {mediaLoading ? <div className={styles.dashboardLoading}>Loading your media library…</div> : mediaAssets.length ? (
                <div className={styles.mediaGrid}>{mediaAssets.map(asset => <article className={styles.mediaCard} key={asset.path}>
                  <img src={asset.url} alt={asset.name} loading="lazy" />
                  <div><span title={asset.name}>{asset.name}</span><small>{asset.siteName}</small><Link href={'/builder/sites/' + asset.siteId + '/editor'}>Open website editor</Link></div>
                </article>)}</div>
              ) : !mediaError ? <div className={styles.mediaEmpty}>No images have been uploaded yet. Open a website editor and add images to its media library.</div> : null}
            </div>
          </div>
        ) : active === 'settings' ? (
          <div className={styles.dashboardContent}><div className={styles.dashboardWelcome}><div><p className={styles.dashboardEyebrow}>YOUR PROFILE</p><h1>Account settings</h1><p>Manage your MifiTech Builder workspace.</p></div></div><div className={styles.dashboardPanel}><h3>Account access</h3><p className={styles.workspaceNote}>Your sign-in and account details are managed securely through your MifiTech account.</p><button className={styles.settingsSignOut} onClick={logout}>Sign out of this account</button></div></div>
        ) : (
          <div className={styles.dashboardContent}><div className={styles.dashboardWelcome}><div><p className={styles.dashboardEyebrow}>WORKSPACE TOOLS</p><h1>{comingSoon[active]?.title || 'Help & support'}</h1><p>{comingSoon[active]?.description || 'Help resources and support options will be available here.'}</p></div></div><div className={styles.dashboardPanel}><h3>This area is not available yet</h3><p className={styles.workspaceNote}>We’re building this feature into MifiTech Builder. Your existing websites and editor are ready to use in the meantime.</p><button className={styles.dashboardCreateButton} onClick={() => selectSection('websites')}>Go to my websites</button></div></div>
        )}
      </section>

      {sitePendingDelete && (
        <div
          className={styles.deleteModalOverlay}
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget && !deleting) setSitePendingDelete(null);
          }}
        >
          <section
            className={styles.deleteModal}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            aria-describedby="delete-modal-description"
          >
            <div className={styles.deleteModalIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" />
              </svg>
            </div>
            <p className={styles.deleteModalEyebrow}>WEBSITE REMOVAL</p>
            <h2 id="delete-modal-title">Delete this website?</h2>
            <p id="delete-modal-description" className={styles.deleteModalDescription}>
              You’re about to permanently delete <strong>{sitePendingDelete.name}</strong>.
              Its saved pages and website data will be removed. This action cannot be undone.
            </p>
            {deleteError && <p className={styles.deleteModalError} role="alert">{deleteError}</p>}
            <div className={styles.deleteModalActions}>
              <button type="button" className={styles.deleteCancelButton} onClick={() => setSitePendingDelete(null)} disabled={deleting}>
                Keep website
              </button>
              <button type="button" className={styles.deleteConfirmButton} onClick={confirmDeleteSite} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Yes, delete website'}
              </button>
            </div>
            <p className={styles.deleteModalFootnote}>Please make sure you no longer need this website before continuing.</p>
          </section>
        </div>
      )}
    </main>
  );
}
