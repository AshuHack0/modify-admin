'use client';

import Link from 'next/link';
import { ENQUIRY_STATUSES, useApi, when } from '@/lib/client';
import styles from './dashboard.module.css';

interface Stats {
  enquiries30d: number;
  builds30d: number;
  publishedVehicles: number;
  publishedProducts: number;
  enquiriesByStatus: Record<string, number>;
  recent: { id: string; reference: string; name: string; status: string; createdAt: string }[];
}

export default function Dashboard() {
  const { data, error } = useApi<Stats>('stats');
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  const tiles = [
    ['Enquiries, last 30 days', data.enquiries30d],
    ['Saved builds, last 30 days', data.builds30d],
    ['Published vehicles', data.publishedVehicles],
    ['Published products', data.publishedProducts],
  ] as const;

  return (
    <>
      <h1>Dashboard</h1>
      <div className={styles.tiles}>
        {tiles.map(([label, value]) => (
          <div className="card" key={label}>
            <p className="muted">{label}</p>
            <p className={styles.value}>{value}</p>
          </div>
        ))}
      </div>
      <div className="toolbar">
        {ENQUIRY_STATUSES.map((s) => (
          <Link key={s} href={`/enquiries?status=${s}`} className="badge">
            {s}: {data.enquiriesByStatus[s]}
          </Link>
        ))}
      </div>
      <div className="tableWrap">
        <table>
          <thead>
            <tr><th>Recent enquiry</th><th>Name</th><th>Status</th><th>Received</th></tr>
          </thead>
          <tbody>
            {data.recent.map((e) => (
              <tr key={e.id}>
                <td><Link href={`/enquiries/${e.id}`}>{e.reference}</Link></td>
                <td>{e.name}</td>
                <td><span className="badge">{e.status}</span></td>
                <td>{when(e.createdAt)}</td>
              </tr>
            ))}
            {!data.recent.length && <tr><td colSpan={4} className="muted">No enquiries yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
