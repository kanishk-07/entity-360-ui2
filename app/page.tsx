import { Globe } from "@/components/search/globe";
import { PersonSearch } from "@/components/search/person-search";
import { Profiles } from "@/components/search/profiles";
import "./search.css";

export default function Home() {
  return (
    <main className="container-width home">
      <section className="search-stage">
        <Globe />
        <div className="search-copy">
          <h1>Person search</h1>
          <p>Explore identities, relationships and regulatory records.</p>
          <PersonSearch />
        </div>
      </section>
      <Profiles view="recent" />
    </main>
  );
}
