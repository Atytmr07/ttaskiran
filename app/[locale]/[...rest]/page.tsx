import { notFound } from 'next/navigation';

// Unknown addresses under /tr and /en land here so they get the localized
// not-found page (app/[locale]/not-found.tsx) instead of Next's English one.
export default function CatchAllPage() {
  notFound();
}
