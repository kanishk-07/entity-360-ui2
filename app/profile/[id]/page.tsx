import { notFound } from "next/navigation";
import { directory, findPerson } from "@/lib/directory";
import { getProfile } from "@/lib/profile";
import { Dashboard } from "@/components/profile/dashboard";
import "../profile.css";
import "../immersive.css";

export function generateStaticParams() {
  return directory.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/profile/[id]">) {
  const { id } = await params;
  return { title: findPerson(id)?.name ?? "Profile not found" };
}

export default async function ProfilePage({ params }: PageProps<"/profile/[id]">) {
  const { id } = await params;
  const profile = getProfile(id);
  if (!profile) notFound();
  return <Dashboard key={id} profile={profile} />;
}
