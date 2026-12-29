import Link from "next/link";

export default function NotFound() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link href="/" className="text-accent underline underline-offset-4">
        Back to Overview
      </Link>
    </section>
  );
}
