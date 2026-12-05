'use client';

import { useState } from 'react';
import { Icon } from './ui';

type Props = { onOpenHunt: () => void };

const sampleThreads = [
  { initials: 'HR', name: 'Harbourview Realty', preview: 'Thanks. Can you send me more details?', time: '2m ago', unread: true, category: 'Real estate' },
  { initials: 'OP', name: 'Oakline Properties', preview: 'That sounds great!', time: '12m ago', unread: true, category: 'Property' },
  { initials: 'NE', name: 'Northstar Estates', preview: 'Is the 3-bedroom still available?', time: '1h ago', unread: false, category: 'Real estate' },
];

export default function WhatsApp({ onOpenHunt }: Props) {
  const [showSetup, setShowSetup] = useState(false);
  const [selected, setSelected] = useState(0);
  const [filter, setFilter] = useState('All');
  const [reply, setReply] = useState('');
  const [query, setQuery] = useState('');
  return <div className="wa-workspace">
    <div className="wa-heading-row">
      <div><span className="wa-eyebrow">COMMUNICATIONS</span><h2>WhatsApp</h2><p>Manage MifiTech conversations and approved outreach in one place.</p></div>
      <div className="wa-heading-actions"><span className="wa-state"><i/>Preview · Not connected</span><button className="wa-connect" onClick={() => setShowSetup(true)}><Icon n="link"/>Connect WhatsApp</button></div>
    </div>
    <div className="wa-notice"><Icon n="info"/> <span><b>Connect your WhatsApp Business number</b> to activate the shared inbox. Your existing app setup will be checked before any changes.</span></div>
    <div className="wa-inbox">
      <aside className="wa-thread-list">
        <div className="wa-thread-title"><h3>Inbox</h3><button aria-label="Inbox filters"><Icon n="sliders"/></button></div>
        <div className="wa-filters">{['All','Unread','Assigned'].map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div>
        <label className="wa-search"><Icon n="search"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search contacts…"/></label>
        <div className="wa-threads">{sampleThreads.filter((t)=> (filter==='Unread'?t.unread:true) && (t.name+' '+t.preview).toLowerCase().includes(query.toLowerCase())).map((t)=><button key={t.name} onClick={()=>setSelected(sampleThreads.indexOf(t))} className={'wa-thread '+(selected===sampleThreads.indexOf(t)?'selected':'')}><i className={'wa-avatar '+(sampleThreads.indexOf(t)===0?'orange':'')}>{t.initials}</i><span className="wa-thread-copy"><b>{t.name}</b><small>{t.preview}</small></span><span className="wa-thread-meta"><small>{t.time}</small>{t.unread&&<i/>}</span></button>)}</div>
        <p className="wa-sample-label">Illustrative sample conversations</p>
      </aside>
      <section className="wa-chat">
        <header className="wa-chat-head"><i className="wa-avatar orange">{sampleThreads[selected].initials}</i><div><b>{sampleThreads[selected].name}</b><small>+234 800 000 0000 · Sample contact</small></div><span className="wa-tag">Sample enquiry</span></header>
        <div className="wa-chat-body">
          <span className="wa-day">SAMPLE CONVERSATION</span>
          <div className="wa-bubble incoming">Hello, I’m interested in getting a website for my property listings. Can you help?<small>10:24 AM</small></div>
          <div className="wa-bubble outgoing">Thank you for reaching out! 🙏 Yes, we can help you build a professional website for your real estate business.<small>10:26 AM · ✓✓</small></div>
          <div className="wa-bubble incoming">Great! Please send me more details.<small>10:28 AM</small></div>
        </div>
        <form className="wa-reply" onSubmit={e=>{e.preventDefault();setReply('');}}><button type="button" aria-label="Attach file"><Icon n="paperclip"/></button><input value={reply} onChange={e=>setReply(e.target.value)} placeholder="Reply is unavailable until WhatsApp is connected…" disabled/><button type="submit" disabled><Icon n="send"/></button></form>
      </section>
      <aside className="wa-contact">
        <h3>Contact details</h3><div className="wa-contact-main"><i className="wa-avatar large orange">{sampleThreads[selected].initials}</i><div><b>{sampleThreads[selected].name}</b><small>+234 800 000 0000</small></div></div>
        <div className="wa-pills"><span>{sampleThreads[selected].category}</span><span>Website prospect</span></div>
        <span className="wa-interest"><Icon n="star"/>Interested</span>
        <div className="wa-assignee"><label>Assigned to</label><select defaultValue="Glory"><option>Glory</option><option>Rachael</option><option>Unassigned</option></select></div>
        <button className="wa-open-hunt" onClick={onOpenHunt}><Icon n="ext"/>Open prospect in HUNT</button>
      </aside>
    </div>
    <p className="wa-footnote"><Icon n="info"/> This is a visual preview with sample data. No messages have been sent and no WhatsApp account is connected.</p>
    {showSetup&&<div className="wa-modal-backdrop" role="presentation" onClick={()=>setShowSetup(false)}><section className="wa-modal" role="dialog" aria-modal="true" aria-labelledby="wa-setup-title" onClick={e=>e.stopPropagation()}><button className="wa-modal-close" onClick={()=>setShowSetup(false)} aria-label="Close">×</button><span className="wa-eyebrow">WHATSAPP SETUP</span><h3 id="wa-setup-title">Connect MifiTech’s business number</h3><p>Preferred number: <b>+234 906 785 9200</b></p><div className="wa-notice"><Icon n="info"/> Your number is currently used in the WhatsApp Business app. We must verify Meta eligibility and migration/coexistence options before making changes.</div><ol><li>Confirm Meta Business Portfolio and business verification.</li><li>Check number eligibility and current app registration.</li><li>Configure the official WhatsApp Business Platform and secure webhooks.</li><li>Test inbound messages and approved templates before activation.</li></ol><p className="wa-modal-note">No account changes are made from this preview. The existing app and chats must not be disrupted.</p><button className="wa-connect full" onClick={()=>setShowSetup(false)}>Close setup preview</button></section></div>}
  </div>;
}
