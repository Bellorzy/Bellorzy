import type { Photo } from "@/lib/photos";

/** A real event photo. Phones get the small file. */
export default function EventPhoto({ photo, sizes }: { photo: Photo; sizes: string }) {
  const src = `/assets/events/${photo.name}`;
  return <img src={`${src}-1600.webp`} srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`} sizes={sizes} width={1600} height={900} alt={photo.alt} loading="lazy" decoding="async" />;
}
