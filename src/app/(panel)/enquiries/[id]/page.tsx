'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ENQUIRY_STATUSES, api, useApi, when } from '@/lib/client';
import styles from './detail.module.css';

interface Enquiry {
  id: string;
  reference: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  preferredContact: string | null;
  message: string | null;
  consentMarketing: boolean;
  source: string;
  status: string;
  assignedToId: string | null;
  buildSnapshot: unknown;
  createdAt: string;
  notes: { id: string; body: string; createdAt: string; author: { name: string } }[];
}

export default function EnquiryPage({ params }: { params: { id: string } }) {
  const { data, set, error } = useApi<Enquiry>(`enquiries/${params.id}`);
  const team = useApi<{ id: string; name: string }[]>('team');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');

  async function send(path: string, method: 'POST' | 'PATCH', body: unknown) {
    setBusy(true);
    setSaveError('');
    try {
      set(await api<Enquiry>(path, { method, body }));
      return true;
    } catch (e) {
      setSaveError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  const facts = [
    ['Email', data.email],
    ['Phone', data.phone],
    ['City', data.city],
    ['Prefers', data.preferredContact],
    ['Marketing consent', data.consentMarketing ? 'Yes' : 'No'],
    ['Came from', data.source],
    ['Received', when(data.createdAt)],
  ];

  return (
    <>
      <Link href="/enquiries">← Enquiries</Link>
      <h1>{data.reference} · {data.name}</h1>
      <div className="toolbar">
        <label>
          Status{' '}
          <select value={data.status} disabled={busy} onChange={(e) => send(`enquiries/${data.id}`, 'PATCH', { status: e.target.value })}>
            {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>
          Assigned to{' '}
          <select value={data.assignedToId ?? ''} disabled={busy} onChange={(e) => send(`enquiries/${data.id}`, 'PATCH', { assignedToId: e.target.value || null })}>
            <option value="">Nobody</option>
            {team.data?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
      </div>
      {saveError && <p className="error">{saveError}</p>}
      <div className={styles.grid}>
        <section className="card">
          <h2>Customer</h2>
          <dl className={styles.facts}>
            {facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v || '—'}</dd></div>
            ))}
          </dl>
          {data.message && <p className={styles.message}>{data.message}</p>}
        </section>
        <section className="card">
          <h2>Internal notes</h2>
          {data.notes.map((n) => (
            <div key={n.id} className={styles.note}>
              <p className="muted">{n.author.name} · {when(n.createdAt)}</p>
              <p className={styles.body}>{n.body}</p>
            </div>
          ))}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await send(`enquiries/${data.id}/notes`, 'POST', { body: note.trim() })) setNote('');
            }}
          >
            <textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" aria-label="New note" />
            <button disabled={busy || !note.trim()}>Add note</button>
          </form>
        </section>
      </div>
      {data.buildSnapshot != null && (
        <section className={`card ${styles.build}`}>
          <h2>Configured build (prices at the time of enquiry)</h2>
          <pre>{JSON.stringify(data.buildSnapshot, null, 2)}</pre>
        </section>
      )}
    </>
  );
}
