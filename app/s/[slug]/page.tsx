import Link from 'next/link';
import { notFound } from 'next/navigation';
import styles from './published.module.css';
export const dynamic = 'force-dynamic';
async function getPublished(slug:string) {
  const base=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!base||!key)return null;
  const response=await fetch(base+'/rest/v1/builder_sites?select=id,name,slug,industry,theme,settings,published_version_id,status&slug=eq.'+encodeURIComponent(slug)+'&status=eq.published',{headers:{apikey:key},cache:'no-store'});
  if(!response.ok)return null; const sites=await response.json(); if(!sites?.length)return null;
  const site=sites[0]; const versionResponse=await fetch(base+'/rest/v1/builder_site_versions?select=snapshot&id=eq.'+encodeURIComponent(site.published_version_id),{headers:{apikey:key},cache:'no-store'});
  if(!versionResponse.ok)return null;const versions=await versionResponse.json();if(!versions?.length)return null;
  return {site,snapshot:versions[0].snapshot};
}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const data=await getPublished(slug);return {title:data?.snapshot?.pages?.[0]?.seo_json?.title||data?.site?.name||'Website',description:data?.snapshot?.pages?.[0]?.seo_json?.description||'Business website'};}
export default async function PublishedSite({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const data=await getPublished(slug);if(!data)notFound();const page=data.snapshot.pages?.find((p:any)=>p.is_homepage)||data.snapshot.pages?.[0];const blocks=page?.content_json||[];return <main className={styles.site}><header className={styles.header}><strong>{data.site.name}</strong><a href="#contact">Contact</a></header>{blocks.map((block:any,index:number)=><section className={styles.section} key={index} id={block.type==='contact'?'contact':undefined}><span className={styles.kicker}>{block.type==='hero'?'WELCOME':block.type?.toUpperCase()}</span><h1>{block.title}</h1>{block.subtitle&&<p className={styles.lead}>{block.subtitle}</p>}{block.body&&<p>{block.body}</p>}{block.items&&<ul>{block.items.map((item:string,i:number)=><li key={i}>{item}</li>)}</ul>}{block.button&&<a className={styles.cta} href="#contact">{block.button}</a>}</section>)}<footer className={styles.footer}>Website created with <Link href="/website-builder">MifiTech Website Builder</Link></footer></main>}
