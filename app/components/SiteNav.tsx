// Path: app/components/SiteNav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

type NavItem = { label: string; href: string };
const defaultLinks: NavItem[] = [
  { label: 'Services', href: '/services' },
  { label: 'Industry solutions', href: '/solutions' },
  { label: 'Website design', href: '/website-design' },
  { label: 'E-commerce', href: '/ecommerce-website-development' },
  { label: 'Web applications', href: '/web-application-development' },
  { label: 'Business software', href: '/business-management-software' },
  { label: 'Inventory software', href: '/inventory-management-software' },
  { label: 'SEO services', href: '/seo-services' },
  { label: 'Demo studio', href: '/demos' },
  { label: 'Our work', href: '/projects' },
  { label: 'Client reviews', href: '/client-reviews' },
  { label: 'Our approach', href: '/our-approach' },
  { label: 'FAQs', href: '/faqs' },
  { label: 'Website guide', href: '/how-to-build-a-website-in-nigeria' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
];

export default function SiteNav({ items = defaultLinks }: { items?: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const routeAliases: Record<string, string> = { '/#services': '/services', '/#demos': '/demos', '/#work': '/projects', '/#testimonials': '/client-reviews', '/#process': '/our-approach', '/#faqs': '/faqs' };
  const links = items.map((item) => ({ ...item, href: routeAliases[item.href] || item.href }));
  for (const item of defaultLinks) {
    if (!links.some((link) => link.href === item.href)) links.push(item);
  }
  // The desktop bar shows only the main sections; the mobile menu and footer list everything.
  const primaryHrefs = ['/services', '/demos', '/projects', '/our-approach', '/about'];
  const primary = links.filter((link) => primaryHrefs.includes(link.href));
  const desktopLinks = primary.length >= 3 ? primary : links.slice(0, 5);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const firstLink = mobileNavRef.current?.querySelector<HTMLAnchorElement>('a');
    firstLink?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', close);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!pathname.startsWith('/demos/') && !pathname.startsWith('/previews/')) {
      document.documentElement.dataset.theme = 'light';
    }
  }, [pathname]);

  if (pathname === '/website-builder' || pathname === '/builder/login' || pathname === '/builder/signup' || pathname === '/builder/register' || pathname === '/builder/dashboard' || pathname.startsWith('/builder/dashboard/') || pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/demos/') || pathname.startsWith('/previews/') || pathname.startsWith('/proposal/')) return null;

  return (
    <header className="studio-header mifi-primary-header">
      <div className="studio-container studio-nav-inner">
        <Link className="studio-brand" href="/" aria-label="MifiTech home">
          <img src="/brand/logo-b-mark.svg" alt="" width={56} height={30} style={{ flex: 'none' }} />
          <span className="studio-brand-copy">
            <strong><span className="brand-mifi">Mifi</span>Tech<span className="brand-period">.</span></strong>
            <small>Websites · Apps · Digital Solutions</small>
          </span>
        </Link>
        <nav className="studio-desktop-nav" aria-label="Main navigation">
          {desktopLinks.map((item, index) => {
            const active = item.href === '/blog' ? pathname === '/blog' || pathname.startsWith('/blog/') : item.href === '/about' ? pathname === '/about' : item.href.startsWith('/#') ? false : pathname === item.href || pathname.startsWith(item.href + '/');
            return <Link href={item.href} key={item.label + index} className={active ? 'active' : undefined}>{item.label}</Link>;
          })}
        </nav>
        <div className="studio-nav-actions">
          <Link href="/#contact">Start a project</Link>
          <button
            type="button"
            className="studio-menu-button"
            ref={menuButtonRef}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="studio-mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
        </div>
      </div>
      {open && (
        <nav ref={mobileNavRef} className="studio-mobile-nav" id="studio-mobile-navigation" aria-label="Mobile navigation">
          {links.map((item, index) => <Link href={item.href} key={item.label + index} onClick={() => setOpen(false)}>{item.label}</Link>)}
          <Link href="/#contact" onClick={() => setOpen(false)}>Start a project</Link>
        </nav>
      )}
    </header>
  );
}
