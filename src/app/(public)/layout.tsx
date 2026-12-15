import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { FooterSkeleton } from "@/components/layout/FooterSkeleton";
import { Suspense } from "react";
import { HeaderSkeleton } from "@/components/layout/HeaderSkeleton";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <Suspense fallback={<HeaderSkeleton />}>
        <Header />
      </Suspense>
      {children}
      <Suspense fallback={<FooterSkeleton />}>
        <Footer />
      </Suspense>
    </main>
  );
}
