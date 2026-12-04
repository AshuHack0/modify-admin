'use client';

import { useState } from 'react';
import { PUBLISH_STATUSES, api, useApi } from '@/lib/client';
import { useUser } from './Shell';
import styles from './CatalogueTable.module.css';

export interface Item {
  id: string;
  price: number;
  status?: string;
  label: string;
  detail?: string;
  swatch?: string;
}

interface Props<T> {
  title: string;
  path: 'vehicles' | 'products' | 'paints';
  priceKey: 'price' | 'basePrice';
  toItem: (row: T) => Item;
}

export default function CatalogueTable<T>({ title, path, priceKey, toItem }: Props<T>) {
  const { data, error, reload } = useApi<{ data: T[] }>(path);
  const [search, setSearch] = useState('');
  const canEdit = useUser().role === 'admin';
  const items = data?.data.map(toItem).filter((i) => `${i.label} ${i.detail ?? ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <h1>{title}</h1>
      <div className="toolbar">
        <input type="search" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        <span className="muted">{items ? `${items.length} shown` : 'Loading…'}</span>
        {!canEdit && <span className="muted">Read only: only an admin can change the catalogue.</span>}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="tableWrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Price (₹)</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {items?.map((item) => (
              <Row key={`${item.id}:${item.price}:${item.status}`} item={item} path={path} priceKey={priceKey} canEdit={canEdit} saved={reload} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Row({ item, path, priceKey, canEdit, saved }: { item: Item; path: string; priceKey: string; canEdit: boolean; saved: () => void }) {
  const [price, setPrice] = useState(String(item.price));
  const [status, setStatus] = useState(item.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const valid = /^\d+$/.test(price);
  const dirty = price !== String(item.price) || status !== item.status;

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api(`${path}/${item.id}`, {
        method: 'PATCH',
        body: { [priceKey]: Number(price), ...(status ? { status } : {}) },
      });
      saved();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <tr>
      <td>
        {item.swatch && <span className={styles.swatch} style={{ background: item.swatch }} />}
        {item.label}
        {item.detail && <p className="muted">{item.detail}</p>}
        {error && <p className="error">{error}</p>}
      </td>
      <td>
        <input className={styles.price} inputMode="numeric" value={price} disabled={!canEdit} onChange={(e) => setPrice(e.target.value)} aria-label={`Price of ${item.label}`} />
      </td>
      <td>
        {status ? (
          <select value={status} disabled={!canEdit} onChange={(e) => setStatus(e.target.value)} aria-label={`Status of ${item.label}`}>
            {PUBLISH_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        ) : (
          <span className="muted">—</span>
        )}
      </td>
      <td>{canEdit && <button disabled={!dirty || !valid || busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>}</td>
    </tr>
  );
}
