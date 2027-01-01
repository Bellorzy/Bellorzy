import type { Photo } from "@/lib/photos";

/** A real event photo. Phones get the small file. */
export default function EventPhoto({ photo, sizes, first }: { photo: Photo; sizes: string; /** It is what people see first, so load it at once. */ first?: boolean }) {
  const src = `/assets/events/${photo.name}`;
  if (photo.small) return <img className="is-small" src={`${src}-800.webp`} width={800} height={450} alt={photo.alt} loading="lazy" decoding="async" />;
  return <img src={`${src}-1600.webp`} srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`} sizes={sizes} width={1600} height={900} alt={photo.alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />;
}
