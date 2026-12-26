import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { StudioAtmosphere, WorkshopLandscape } from "@/components/StudioAtmosphere";
import { CHARACTER_INFO, SUPPORTED_CHARACTERS } from "@/lib/svg/types";

export default function HomePage() {
  return <div className="studio-site">
    <StudioAtmosphere page="home" />
    <SiteHeader section="home" />
    <main className="home-content">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="ink-label"><span className="ink-dash" /> THE CHIBI WORKSHOP</p>
          <h1 id="home-title">A little character<br />for your <em>README.</em></h1>
          <p className="hero-description">Meet the chibis, make them your own, and bring a little animated charm to your GitHub profile.</p>
          <div className="hero-actions">
            <Link className="ink-button" href="/studio">Enter Character Studio <ArrowUpRight size={17} /></Link>
            <Link className="ink-link" href="/composer">Explore Banner Composer <ArrowRight size={16} /></Link>
          </div>
        </div>
        <div className="hero-sheet" aria-label="The four animated Chibi World characters">
          <div className="sheet-heading"><span>CHARACTER STUDIES</span><span>NO. 01–04</span></div>
          <div className="hero-characters">
            <WorkshopLandscape />
            {SUPPORTED_CHARACTERS.map((id, index) => <figure key={id} className="hero-character">
              <div className="character-art"><img src={`/api/chibi?char=${id}&theme=transparent&ledge=none`} alt={`Animated ${CHARACTER_INFO[id].label} chibi`} /></div>
              <figcaption><span>0{index + 1}</span> {CHARACTER_INFO[id].label}</figcaption>
            </figure>)}
          </div>
          <div className="sheet-footer"><span>CHIBI WORLD / MODEL SHEET</span><span aria-hidden="true">✳</span></div>
        </div>
      </section>
      <section className="home-index" aria-labelledby="index-title">
        <div className="index-heading">
          <div><p className="ink-label">WORKSHOP INDEX</p><h2 id="index-title">Tools for your profile</h2></div>
          <ArrowDownRight size={30} strokeWidth={1.3} aria-hidden="true" />
        </div>
        <div className="feature-list">
          <Link className="feature-entry" href="/studio"><span className="feature-number">01</span>
            <div><h3>Character Studio</h3><p>Choose a chibi, tune its swing, and create an animated SVG embed.</p></div><ArrowUpRight size={19} /></Link>
          <Link className="feature-entry" href="/composer"><span className="feature-number">02</span>
            <div><h3>Banner Composer</h3><p>Arrange the whole cast on your own banner, right down to each sitting position.</p></div><ArrowUpRight size={19} /></Link>
          <Link className="feature-entry" href="/composer#banner-export"><span className="feature-number">03</span>
            <div><h3>Animated GIF export</h3><p>Turn your composition into one downloadable GIF for your README.</p></div><ArrowUpRight size={19} /></Link>
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>;
}
