'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import styles from './builder.module.css';

type Site = {
  id: string;
  name: string;
  slug: string;
  industry: string;
  status: string;
  created_at?: string;
  updated_at?: string;
};

const navigation = [
  { label: 'Overview', icon: '⌂', key: 'overview' },
  { label: 'My websites', icon: '▣', key: 'websites' },
  { label: 'Analytics', icon: '▥', key: 'analytics' },
  { label: 'Leads & enquiries', icon: '✉', key: 'leads' },
  { label: 'Media library', icon: '▧', key: 'media' },
  { label: 'Domains', icon: '◎', key: 'domains' },
  { label: 'Billing', icon: '₦', key: 'billing' },
];

const comingSoon: Record<string, { title: string; description: string }> = {
  analytics: { title: 'Website analytics', description: 'Visitor insights and traffic reports will appear here when analytics tracking is connected to your website.' },
  leads: { title: 'Leads & enquiries', description: 'Enquiries submitted through your published websites will be organised here once the enquiry inbox is enabled.' },
  media: { title: 'Media library', description: 'Your images, documents and other website assets will be available in one place when media management is enabled.' },
  domains: { title: 'Domains', description: 'Connect and manage a custom domain for your website. Domain management is not yet available in this workspace.' },
  billing: { title: 'Billing & plans', description: 'Your plan, invoices and payment history will be shown here when online billing is enabled.' },
};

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
  const [mobileNav, setMobileNav] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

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

  const published = sites.filter(site => site.status === 'published').length;
  const drafts = sites.length - published;
  const latestUpdate = useMemo(() => {
    const dates = sites.map(site => site.updated_at || site.created_at).filter(Boolean) as string[];
    return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];
  }, [sites]);
  const filteredSites = sites.filter(site => [site.name, site.slug, site.industry, site.status].join(' ').toLowerCase().includes(search.toLowerCase()));

  async function logout() {
    await fetch('/api/builder/auth/logout', { method: 'POST' });
    window.location.href = '/builder/login';
  }

  function selectSection(key: string) {
    setActive(key);
    setMobileNav(false);
    setSearch('');
  }

  return (
    <main className={styles.dashboardShell}>
      <aside className={`${styles.dashboardSidebar} ${mobileNav ? styles.dashboardSidebarOpen : ''}`}>
        <Link href="/website-builder" className={styles.dashboardBrand}>Mifi<span>Tech</span><small>BUILDER</small></Link>
        <div className={styles.workspaceLabel}>WORKSPACE</div>
        <nav className={styles.dashboardNav} aria-label="Dashboard navigation">
          {navigation.map(item => (
            <button key={item.key} className={active === item.key ? styles.dashboardNavActive : ''} onClick={() => selectSection(item.key)}>
              <span className={styles.dashboardNavIcon}>{item.icon}</span>{item.label}
              {item.key === 'websites' && sites.length > 0 && <small>{sites.length}</small>}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <div className={styles.sidebarHelp}><span>?</span><div><b>Need a hand?</b><small>Get help with your website</small></div></div>
          <button className={styles.dashboardNavButton} onClick={() => selectSection('settings')}><span className={styles.dashboardNavIcon}>⚙</span>Account settings</button>
          <button className={styles.dashboardNavButton} onClick={logout}><span className={styles.dashboardNavIcon}>↪</span>Sign out</button>
          <div className={styles.sidebarBrandNote}>Made for growing businesses.<br /><b>Powered by MifiTech.</b></div>
        </div>
      </aside>

      {mobileNav && <button className={styles.dashboardScrim} aria-label="Close menu" onClick={() => setMobileNav(false)} />}

      <section className={styles.dashboardMain}>
        <header className={styles.dashboardTopbar}>
          <button className={styles.dashboardMenuButton} onClick={() => setMobileNav(v => !v)} aria-label="Open navigation">☰</button>
          <div className={styles.dashboardBreadcrumb}>Workspace <span>/</span> <b>{navigation.find(item => item.key === active)?.label || (active === 'settings' ? 'Account settings' : 'Overview')}</b></div>
          <div className={styles.dashboardTopActions}>
            <label className={styles.dashboardSearch}><span>⌕</span><input value={search} onChange={event => { setSearch(event.target.value); if (active !== 'websites' && active !== 'overview') setActive('websites'); }} placeholder="Search your websites" /></label>
            <div className={styles.notificationWrap}>
              <button className={styles.notificationButton} aria-label="Notifications" onClick={() => setNotificationsOpen(v => !v)}>♧<i /></button>
              {notificationsOpen && <div className={styles.notificationPopover}><b>Notifications</b><p>{sites.length ? 'Your workspace is up to date.' : 'Your workspace is ready. Create your first website to get started.'}</p><small>Workspace updates</small></div>}
            </div>
            <div className={styles.profileChip}><span className={styles.profileAvatar}>M</span><span><b>My workspace</b><small>Website owner</small></span></div>
          </div>
        </header>

        {active === 'overview' || active === 'websites' ? (
          <div className={styles.dashboardContent}>
            <div className={styles.dashboardWelcome}>
              <div><p className={styles.dashboardEyebrow}>YOUR BUSINESS WORKSPACE</p><h1>{active === 'overview' ? 'Good to see you.' : 'Your websites'}</h1><p>{active === 'overview' ? 'Everything you need to build and manage your online presence, in one place.' : 'Manage, edit and publish all your business websites from here.'}</p></div>
              <Link href="/builder/new" className={styles.dashboardCreateButton}><span>＋</span> Create new website</Link>
            </div>

            {active === 'overview' && <div className={styles.dashboardStats}>
              <article><span className={styles.statIcon}>▣</span><small>Total websites</small><strong>{loading ? '—' : sites.length}</strong><p>Websites in your workspace</p></article>
              <article><span className={styles.statIcon}>↗</span><small>Published websites</small><strong>{loading ? '—' : published}</strong><p>Live and available online</p></article>
              <article><span className={styles.statIcon}>✎</span><small>Draft websites</small><strong>{loading ? '—' : drafts}</strong><p>Still being worked on</p></article>
              <article><span className={styles.statIcon}>◷</span><small>Last workspace update</small><strong className={styles.statDate}>{loading ? '—' : formatDate(latestUpdate)}</strong><p>Based on your website records</p></article>
            </div>}

            <div className={styles.dashboardSectionHeading}><div><p className={styles.dashboardEyebrow}>{active === 'overview' ? 'YOUR PROJECTS' : 'WEBSITE MANAGEMENT'}</p><h2>{active === 'overview' ? 'Recent websites' : 'All websites'} <span>{sites.length}</span></h2></div><button onClick={() => selectSection('websites')}>View all websites <b>→</b></button></div>

            {error && <div className={styles.dashboardError}>{error} <button onClick={() => window.location.reload()}>Try again</button></div>}
            {loading ? <div className={styles.dashboardLoading}>Loading your websites…</div> : filteredSites.length ? (
              <div className={styles.dashboardSiteGrid}>
                {filteredSites.slice(0, active === 'overview' ? 4 : undefined).map(site => (
                  <article className={styles.dashboardSiteCard} key={site.id}>
                    <div className={styles.sitePreview}><div className={styles.sitePreviewTop}><i /><i /><i /></div><div className={styles.sitePreviewBrand}>{site.name.slice(0, 1).toUpperCase()}</div><div className={styles.sitePreviewLine} /><div className={styles.sitePreviewLineShort} /><div className={styles.sitePreviewButton} /></div>
                    <div className={styles.dashboardSiteInfo}><div className={styles.dashboardSiteMeta}><span className={site.status === 'published' ? styles.publishedPill : styles.draftPill}><i />{site.status === 'published' ? 'Published' : 'Draft'}</span><small>{formatDate(site.updated_at || site.created_at)}</small></div><h3>{site.name}</h3><p>{site.slug}.mifitech.top</p><div className={styles.dashboardSiteFooter}><span>{site.industry}</span><Link href={`/builder/sites/${site.id}/editor`}>Open editor <b>→</b></Link></div></div>
                  </article>
                ))}
              </div>
            ) : !error ? <div className={styles.dashboardEmpty}><div className={styles.emptyIllustration}>＋</div><h3>{search ? 'No matching websites' : 'Your first website starts here.'}</h3><p>{search ? 'Try another search term.' : 'Create a professional website for your business and manage it right here.'}</p>{!search && <Link href="/builder/new" className={styles.dashboardCreateButton}>Create your first website</Link>}</div> : null}

            {active === 'overview' && <div className={styles.dashboardBottomGrid}>
              <article className={styles.dashboardPanel}><div className={styles.panelHeading}><div><p className={styles.dashboardEyebrow}>QUICK ACCESS</p><h3>Make something happen</h3></div></div><div className={styles.quickActions}>
                <Link href="/builder/new"><span>＋</span><b>Create a website</b><small>Start a new business site</small></Link>
                <button onClick={() => selectSection('websites')}><span>▣</span><b>Manage websites</b><small>View and edit your sites</small></button>
                <button onClick={() => selectSection('domains')}><span>◎</span><b>Custom domains</b><small>Explore domain options</small></button>
              </div></article>
              <article className={styles.dashboardPanel}><p className={styles.dashboardEyebrow}>WORKSPACE NOTE</p><h3>Your next step</h3><p className={styles.workspaceNote}>{sites.length ? 'Keep your business information fresh. Open a website to update its content, preview your changes and publish when you are ready.' : 'Start with your business name and category. MifiTech Builder will prepare an editable first draft for you.'}</p><Link href={sites.length ? `/builder/sites/${sites[0].id}/editor` : '/builder/new'} className={styles.textAction}>{sites.length ? 'Continue editing' : 'Get started'} <b>→</b></Link></article>
            </div>}
          </div>
        ) : active === 'settings' ? (
          <div className={styles.dashboardContent}><div className={styles.dashboardWelcome}><div><p className={styles.dashboardEyebrow}>YOUR PROFILE</p><h1>Account settings</h1><p>Manage your MifiTech Builder workspace.</p></div></div><div className={styles.dashboardPanel}><h3>Account access</h3><p className={styles.workspaceNote}>Your sign-in and account details are managed securely through your MifiTech account.</p><button className={styles.settingsSignOut} onClick={logout}>Sign out of this account</button></div></div>
        ) : (
          <div className={styles.dashboardContent}><div className={styles.dashboardWelcome}><div><p className={styles.dashboardEyebrow}>WORKSPACE TOOLS</p><h1>{comingSoon[active]?.title || 'Help & support'}</h1><p>{comingSoon[active]?.description || 'Help resources and support options will be available here.'}</p></div></div><div className={styles.dashboardPanel}><div className={styles.comingSoonIcon}>✦</div><h3>This area is being prepared</h3><p className={styles.workspaceNote}>We’re building this feature into MifiTech Builder. Your existing websites and editor are ready to use in the meantime.</p><button className={styles.dashboardCreateButton} onClick={() => selectSection('websites')}>Go to my websites</button></div></div>
        )}
      </section>
    </main>
  );
}
