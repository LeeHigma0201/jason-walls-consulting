import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page is not here. The services, the work and the home page are.",
  alternates: { canonical: null },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="dots-page" data-ground="coral">
      <h1 className="dots-h dots-h-xl">Wrong wire.</h1>
      <p className="dots-lead">That page isn’t here. The link may be old, or I moved it.</p>
      <div className="dots-row">
        <Link href="/" className="dots-btn">Go home</Link>
        <Link href="/work" className="dots-link">See the work</Link>
        <Link href="/services" className="dots-link">See the prices</Link>
      </div>
    </section>
  );
}
