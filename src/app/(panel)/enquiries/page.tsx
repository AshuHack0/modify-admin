'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { ENQUIRY_STATUSES, api, when } from '@/lib/client';

interface Row {
  id: string;
  reference: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  createdAt: string;
  assignedTo: { name: string } | null;
}
interface Page { data: Row[]; nextCursor: string | null; total: number }

function Inbox() {
  const [status, setStatus] = useState(useSearchParams().get('status') ?? '');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState<Page>();
  const [error, setError] = useState('');

  const filters = new URLSearchParams({ ...(status && { status }), ...(search.trim() && { q: search.trim() }) }).toString();

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(() => {
      api<Page>(`enquiries?${filters}`).then(
        (p) => { if (!stale) { setPage(p); setError(''); } },
        (e: Error) => !stale && setError(e.message),
      );
    }, 250);
    return () => { stale = true; clearTimeout(timer); };
  }, [filters]);

  async function more() {
    try {
      const next = await api<Page>(`enquiries?${filters}&cursor=${page!.nextCursor}`);
      setPage({ ...next, data: [...page!.data, ...next.data] });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <h1>Enquiries</h1>
      <div className="toolbar">
        <input type="search" placeholder="Name, email, phone or reference" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="muted">{page ? `${page.total} total` : 'Loading…'}</span>
        <span className="spacer" />
        <a className="button" href={`/api/admin/enquiries/export.csv?${filters}`}>Export CSV</a>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="tableWrap">
        <table>
          <thead>
            <tr><th>Reference</th><th>Name</th><th>Contact</th><th>Status</th><th>Assigned</th><th>Received</th></tr>
          </thead>
          <tbody>
            {page?.data.map((e) => (
              <tr key={e.id}>
                <td><Link href={`/enquiries/${e.id}`}>{e.reference}</Link></td>
                <td>{e.name}</td>
                <td>{e.phone ?? e.email}</td>
                <td><span className="badge">{e.status}</span></td>
                <td>{e.assignedTo?.name ?? <span className="muted">—</span>}</td>
                <td>{when(e.createdAt)}</td>
              </tr>
            ))}
            {page && !page.data.length && <tr><td colSpan={6} className="muted">No enquiries match.</td></tr>}
          </tbody>
        </table>
      </div>
      {page?.nextCursor && <div className="toolbar"><button onClick={more}>Load more</button></div>}
    </>
  );
}

export default function EnquiriesPage() {
  return <Suspense><Inbox /></Suspense>;
}
