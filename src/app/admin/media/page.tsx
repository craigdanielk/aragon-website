import { listMedia } from "@/lib/aragon/admin-db";
import { formToken, requireAdmin } from "@/lib/aragon/session";
import { Desk } from "../_components/desk";
import { MediaForm } from "../_components/media-form";
import { Panel } from "../_components/ui";

export default async function MediaPage() {
  const admin = await requireAdmin();
  const images = await listMedia();
  return (
    <Desk admin={admin} title="Images">
      <Panel title="Add an image">
        <div className="max-w-xl"><MediaForm formToken={formToken(admin.token)} /></div>
      </Panel>
      {images.length === 0 && <p className="text-sm opacity-70">No images yet. Images added here are offered when you edit a post.</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => (
          <li key={image.id} className="rounded-md border border-[var(--border)] p-3 text-sm">
            {/* Any address may be listed here, so it stays outside next/image. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.location} alt={image.alt} loading="lazy" referrerPolicy="no-referrer" className="mb-2 aspect-video w-full rounded object-cover" />
            <p>{image.alt}</p>
            <p className="break-all text-xs opacity-70">{image.location}</p>
          </li>
        ))}
      </ul>
    </Desk>
  );
}
