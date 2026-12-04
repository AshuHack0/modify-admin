'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext } from 'react';
import { User, useApi } from '@/lib/client';
import styles from './Shell.module.css';

const LINKS = [
  ['/', 'Dashboard'],
  ['/enquiries', 'Enquiries'],
  ['/vehicles', 'Vehicles'],
  ['/products', 'Products'],
  ['/paints', 'Paints'],
] as const;

const UserContext = createContext<User | null>(null);
export const useUser = () => useContext(UserContext)!;

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { data: user, error } = useApi<User>('me');

  async function signOut() {
    await fetch('/api/session/logout', { method: 'POST' });
    window.location.assign('/login');
  }

  if (error) return <p className={`error ${styles.loading}`}>{error}</p>;
  if (!user) return <p className={`muted ${styles.loading}`}>Loading…</p>;

  return (
    <UserContext.Provider value={user}>
      <div className={styles.shell}>
        <aside className={styles.side}>
          <p className={styles.mark}>MODIFIED</p>
          <nav>
            {LINKS.map(([href, label]) => {
              const active = href === '/' ? path === '/' : path.startsWith(href);
              return (
                <Link key={href} href={href} className={active ? styles.active : undefined} aria-current={active ? 'page' : undefined}>
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className={styles.account}>
            <p>{user.name}</p>
            <p className={styles.role}>{user.role}</p>
            <button onClick={signOut}>Sign out</button>
          </div>
        </aside>
        <main className={styles.main}>{children}</main>
      </div>
    </UserContext.Provider>
  );
}
