'use client';

import CatalogueTable from '@/components/CatalogueTable';

interface Paint { id: string; name: string; color: string; price: number }

export default function PaintsPage() {
  return (
    <CatalogueTable<Paint>
      title="Paints"
      path="paints"
      priceKey="price"
      toItem={(p) => ({ id: p.id, label: p.name, price: p.price, swatch: p.color })}
    />
  );
}
