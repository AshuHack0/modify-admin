'use client';

import CatalogueTable from '@/components/CatalogueTable';

interface Product { id: string; name: string; price: number; status: string; category: { name: string } }

export default function ProductsPage() {
  return (
    <CatalogueTable<Product>
      title="Products"
      path="products"
      priceKey="price"
      toItem={(p) => ({ id: p.id, label: p.name, detail: p.category.name, price: p.price, status: p.status })}
    />
  );
}
