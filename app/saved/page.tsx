import { Profiles } from "@/components/search/profiles";
import "../search.css";

export const metadata = { title: "Saved profiles" };

export default function Page() {
  return (
    <main className="container-width">
      <Profiles view="saved" />
    </main>
  );
}
