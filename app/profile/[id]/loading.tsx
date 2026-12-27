export default function LoadingProfile() {
  return (
    <main className="container-width" aria-busy="true">
      <div className="panel empty" role="status">
        Loading profile…
      </div>
    </main>
  );
}
