'use client';
import Link from 'next/link';
import styles from './builder.module.css';

type Props = { form: { name: string; slug: string; industry: string }; change: (key: string, value: string) => void; createSite: (e: React.FormEvent) => void; busy: boolean; message: string };

/** "Create your website" screen. */
export default function NewSiteScreen({ form, change, createSite, busy, message }: Props) {
  return <main className={styles.shell}><header className={styles.top}><Link href="/builder/dashboard" className={styles.brand}>Mifi<span>Tech</span></Link><Link href="/builder/dashboard">Back to dashboard</Link></header><section className={styles.panel}><p className={styles.eyebrow}>LET’S GET STARTED</p><h1>Create your website</h1><p>Choose a name and industry. We’ll prepare an editable first draft for you.</p><form onSubmit={createSite} className={styles.form}><label>Website / business name<input required autoComplete="organization" value={form.name} onChange={e=>change('name',e.target.value)} placeholder="e.g. Grace Bakery" /></label><label>Your free MifiTech address<div className={styles.slug}><input required pattern="[a-z0-9-]{3,40}" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={form.slug} onChange={e=>change('slug',e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,''))} placeholder="gracebakery" /><span>.mifitech.top</span></div></label><label>Business category<select value={form.industry} onChange={e=>change('industry',e.target.value)}>{['General Business','Retail & Ecommerce','Professional Services','Food & Hospitality','Beauty & Wellness','Real Estate','Education','Technology'].map(x=><option key={x}>{x}</option>)}</select></label><button disabled={busy}>{busy?'Creating…':'Create my website'}</button></form>{message&&<p className={styles.message}>{message}</p>}</section></main>;
}
