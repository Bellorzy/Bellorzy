/** A real screen of one of our apps. */
export default function Shot({ name, alt, sizes, first }: { name: string; alt: string; sizes: string; first?: boolean }) {
  const src = `/assets/projects/${name}`;
  return <img className="n-shot" src={`${src}-1600.webp`} srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`} sizes={sizes} width={1600} height={900} alt={alt} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />;
}
