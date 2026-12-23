import { notFound } from "next/navigation";
import { getProject } from "@/store/projects";
import { ProductPanel } from "@/store/components/product-panel";
import { ProductView } from "@/store/components/product-view";

/** A tile on the wall opens to most of the screen. The same address opened directly is the full page. */
export default async function ProductModal({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  return (
    <ProductPanel key={p.id} href={`/products/${p.id}`} labelledBy="panel-title">
      <ProductView project={p} headingId="panel-title" modal />
    </ProductPanel>
  );
}
