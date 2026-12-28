import Link from "next/link";

// The one closing block on every inner page: one line, one button.
export function Closing({ title = "What do you need built?", href = "/contact", label = "Tell me the job" }: { title?: string; href?: string; label?: string }) {
  return (
    <section className="dots-band" style={{ paddingBottom: 64 }}>
      <h2 className="dots-h">{title}</h2>
      <div className="dots-row"><Link href={href} className="dots-btn">{label}</Link></div>
    </section>
  );
}
