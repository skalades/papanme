import { prisma } from "@/lib/prisma";
import ProductManager from "@/components/admin/ProductManager";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' }
  });

  // Convert Decimal to Number for client component
  const serializedProducts = products.map(p => ({
    ...p,
    price: Number(p.price)
  }));

  return (
    <div className="animate-in fade-in duration-500">
      <ProductManager initialProducts={serializedProducts} />
    </div>
  );
}
