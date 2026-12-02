import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HebbalLandingSections from "@/components/lp/HebbalSections";
import { PublishedPage } from "@/components/published/PublishedPage";
import { OG_ASSETS } from "@/lib/constants";
import { fixedPageMetadataFor } from "@/lib/page-metadata";

// Launch landing page for the Hebbal centre. Linked from the Hebbal card on
// /locations. Kept out of search like the other /lp pages.
export async function generateMetadata(): Promise<Metadata> {
  const metadata = await fixedPageMetadataFor("lp/hebbal", {
    title: "Hebbal – Assessment-Led Physiotherapy Coming Soon",
    description:
      "Stance Health is coming to Hebbal, Bengaluru. Join the waitlist for objective movement assessments, expert physiotherapy and personalised recovery plans.",
    image: `${OG_ASSETS}/og-default.png`,
  });
  return { ...metadata, robots: { index: false, follow: false } };
}

export default function HebbalLandingPage() {
  return (
    <PublishedPage slug="lp/hebbal">
      <Navbar />
      <HebbalLandingSections />
      <Footer />
    </PublishedPage>
  );
}
