'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from './ui';

type WaMessage = { id: string; direction: 'in' | 'out'; type: string; text: string; status: string; timestamp: string };
type WaConversation = { phone: string; name: string; messages: WaMessage[]; lastMessage: string; lastMessageAt: string; lastDirection: 'in' | 'out' };
const formatTime = (value: string) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }); };
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'WA';

export default function WhatsApp() {
  const [conversations, setConversations] = useState<WaConversation[]>([]);
  const [selectedPhone, setSelectedPhone] = useState('');
  const [search, setSearch] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<'template' | 'text'>('template');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/whatsapp', { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not load WhatsApp inbox.');
      const items = Array.isArray(data.conversations) ? data.conversations as WaConversation[] : [];
      setConversations(items);
      setSelectedPhone((current) => current || items[0]?.phone || '');
      setError('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load WhatsApp inbox.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const selected = useMemo(() => conversations.find((item) => item.phone === selectedPhone) || null, [conversations, selectedPhone]);
  const filtered = useMemo(() => conversations.filter((item) => (item.name + ' ' + item.phone + ' ' + item.lastMessage).toLowerCase().includes(search.toLowerCase())), [conversations, search]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const to = (selectedPhone || newPhone).replace(/\D/g, '');
    if (!to) { setError('Choose a conversation or enter a test recipient number.'); return; }
    if (mode === 'text' && !draft.trim()) return;
    setSending(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/whatsapp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to, mode, text: draft }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Message could not be sent.');
      setSelectedPhone(to); setNewPhone(''); setDraft('');
      setNotice('Meta accepted the message. Delivery updates will appear after the webhook is connected.');
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'Message could not be sent.'); }
    finally { setSending(false); }
  }

  return <div className="wa-workspace">
    <div className="wa-heading-row">
      <div><span className="wa-eyebrow">COMMUNICATIONS · CLOUD API</span><h2>WhatsApp inbox</h2><p>Send and receive WhatsApp messages from your MifiTech admin.</p></div>
      <div className="wa-heading-actions"><span className="wa-state"><i/>Meta test environment</span><button className="wa-connect" type="button" onClick={() => void refresh()}>Refresh inbox</button></div>
    </div>
    <div className="wa-notice"><Icon n="info"/><span><b>Testing mode is active.</b> Messages use Meta's temporary test sender. Only numbers added as Meta test recipients can receive them. Start with the approved <b>hello_world</b> template; free-form replies require an active 24-hour customer-service window.</span></div>
    {(error || notice) && <div className={error ? 'wa-alert error' : 'wa-alert success'} role="status">{error || notice}</div>}
    <div className="wa-inbox">
      <aside className="wa-thread-list">
        <div className="wa-thread-title"><h3>Conversations</h3><button type="button" onClick={() => void refresh()}>↻</button></div>
        <label className="wa-search"><Icon n="search"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search numbers or contacts…"/></label>
        <form className="wa-new-chat" onSubmit={(event) => { event.preventDefault(); const phone = newPhone.replace(/\D/g, ''); if (/^\d{8,15}$/.test(phone)) { setSelectedPhone(phone); setError(''); setNotice('New test conversation selected. Send the hello_world template to start.'); } else setError('Enter the recipient with country code, digits only.'); }}>
          <input value={newPhone} onChange={(event) => setNewPhone(event.target.value)} placeholder="Recipient, e.g. 2349155958894" inputMode="numeric" aria-label="New WhatsApp recipient"/>
          <button type="submit">New chat</button>
        </form>
        <div className="wa-threads">
          {loading ? <p className="wa-empty">Loading conversations…</p> : filtered.length ? filtered.map((item) => <button type="button" key={item.phone} onClick={() => { setSelectedPhone(item.phone); setNotice(''); setError(''); }} className={'wa-thread '+(selectedPhone === item.phone ? 'selected' : '')}>
            <i className="wa-avatar orange">{initials(item.name)}</i><span className="wa-thread-copy"><b>{item.name}</b><small>{item.lastMessage || item.phone}</small></span><span className="wa-thread-meta"><small>{formatTime(item.lastMessageAt)}</small></span>
          </button>) : <p className="wa-empty">No conversations yet. Start a new chat with your verified test recipient.</p>}
        </div>
        <p className="wa-sample-label">Messages sync here after the Meta webhook is configured.</p>
      </aside>
      <section className="wa-chat">
        {selected || selectedPhone ? <>
          <header className="wa-chat-head"><i className="wa-avatar orange">{initials(selected?.name || selectedPhone)}</i><div><b>{selected?.name || selectedPhone}</b><small>+{selected?.phone || selectedPhone}</small></div><span className="wa-tag">Cloud API</span></header>
          <div className="wa-chat-body"><span className="wa-day">MESSAGE HISTORY</span>
            {selected?.messages?.length ? selected.messages.map((message) => <div key={message.id} className={'wa-bubble '+(message.direction === 'out' ? 'outgoing' : 'incoming')}>{message.text}<small>{formatTime(message.timestamp)} · {message.direction === 'out' ? message.status.replace(/_/g, ' ') : 'received'}</small></div>) : <p className="wa-empty">No messages in this conversation yet. Send the approved test template to begin.</p>}
          </div>
          <form className="wa-reply wa-live-reply" onSubmit={sendMessage}>
            <select aria-label="Message type" value={mode} onChange={(event) => setMode(event.target.value as 'template' | 'text')}><option value="template">Test template</option><option value="text">Text reply</option></select>
            {mode === 'text' ? <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" maxLength={4096}/> : <span className="wa-template-note">Approved template: hello_world</span>}
            <button type="submit" disabled={sending || (mode === 'text' && !draft.trim())}>{sending ? '…' : <Icon n="send"/>}</button>
          </form>
        </> : <div className="wa-empty-chat"><i className="wa-avatar orange"><Icon n="message"/></i><h3>Your WhatsApp conversations</h3><p>Select a conversation or start a new test chat to send your first message.</p></div>}
      </section>
      <aside className="wa-contact">
        <h3>Connection details</h3><div className="wa-contact-main"><i className="wa-avatar large orange"><Icon n="message"/></i><div><b>Meta WhatsApp Cloud API</b><small>Temporary test sender</small></div></div>
        <div className="wa-pills"><span>Test mode</span><span>Not production</span></div>
        <div className="wa-assignee"><label>Webhook status</label><p className="wa-connection-note">Incoming messages and delivery receipts appear after the callback URL and verification token are saved in Meta.</p></div>
        <div className="wa-assignee"><label>Test recipient</label><b>+234 915 595 8894</b><small>Must remain added in Meta API Setup test recipients.</small></div>
        <div className="wa-assignee"><label>Test sender ID</label><small>1588792234310803</small></div>
      </aside>
    </div>
    <p className="wa-footnote"><Icon n="info"/> This inbox sends through Meta's test number. Your existing WhatsApp Business app number is unchanged.</p>
  </div>;
}
