import Box from "@mui/material/Box";
import { getRepo } from "@/lib/repo";
import { SiteNavbar } from "@/components/ui/SiteNavbar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { HomeHero } from "@/components/home/HomeHero";
import { WhyItMatters } from "@/components/home/WhyItMatters";
import { FinalCta } from "@/components/home/FinalCta";

export default async function LandingPage() {
  const template = (await getRepo().getDefaultTemplate()).config;
  const pillars = template.pillars.map((p) => p.name);

  return (
    <Box sx={{ position: "relative", overflowX: "hidden" }}>
      <SiteNavbar />
      <main>
        <HomeHero pillars={pillars} />
        <WhyItMatters />
        <FinalCta />
      </main>
      <SiteFooter />
    </Box>
  );
}
