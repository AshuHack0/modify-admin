'use client';

import CatalogueTable from '@/components/CatalogueTable';

interface Vehicle { id: string; model: string; body: string; basePrice: number; status: string; brand: { name: string } }

export default function VehiclesPage() {
  return (
    <CatalogueTable<Vehicle>
      title="Vehicles"
      path="vehicles"
      priceKey="basePrice"
      toItem={(v) => ({ id: v.id, label: `${v.brand.name} ${v.model}`, detail: v.body, price: v.basePrice, status: v.status })}
    />
  );
}
