import { ChibiPlayground } from "@/components/ChibiPlayground";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StudioAtmosphere } from "@/components/StudioAtmosphere";

export default function StudioPage() {
  return <div className="studio-site">
    <StudioAtmosphere page="studio" />
    <SiteHeader section="studio" />
    <ChibiPlayground />
    <SiteFooter />
  </div>;
}
