import HomeWrapper from "@/components/public/HomeWrapper";
import PageContent from "@/components/public/PageContent";

export default function HomePage() {
  return (
    <main className="relative min-h-screen w-full bg-black overflow-hidden">
      <HomeWrapper />
      <PageContent />
    </main>
  );
}
