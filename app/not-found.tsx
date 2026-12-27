import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-width">
      <div className="panel empty">
        <h1>Profile not found</h1>
        <p>Check the address or look up the person by name.</p>
        <Link className="button" href="/">
          Return to search
        </Link>
      </div>
    </main>
  );
}
