import Navbar from '../components/layout/Navbar';
import { landingNavItems, publicNavbarConfig } from '../components/layout/navbarConfig';
import HeroSection from '../components/landing/HeroSection';
import PreviewSection from '../components/landing/PreviewSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import AboutSection from '../components/landing/AboutSection';
import FaqSection from '../components/landing/FaqSection';
import CtaSection from '../components/landing/CtaSection';
import FooterSection from '../components/landing/FooterSection';
import RevealSection from '../components/landing/RevealSection';
import {
  faqItems,
  featureCards,
  footerColumns,
  heroChecklist,
  howItWorksSteps,
  links,
  previewScreens,
  previewScreenSize,
  projectLinks,
} from '../content/landingContent';

export default function LandingPage() {
  return (
    <div className="landing-shell premium-auth-shell auth-shell-with-nav">
      <Navbar
        {...publicNavbarConfig}
        navItems={landingNavItems}
        metaLink={{ label: 'View on GitHub', href: links.frontendCode }}
      />

      <main className="landing-content">
        <RevealSection className="landing-hero premium-card-block" as="section">
          <HeroSection checklist={heroChecklist} />
          <PreviewSection screens={previewScreens} size={previewScreenSize} />
        </RevealSection>

        <RevealSection>
          <FeaturesSection featureCards={featureCards} />
        </RevealSection>

        <RevealSection>
          <HowItWorksSection steps={howItWorksSteps} />
        </RevealSection>

        <RevealSection>
          <AboutSection links={projectLinks} />
        </RevealSection>

        <RevealSection>
          <FaqSection faqItems={faqItems} />
        </RevealSection>

        <RevealSection>
          <CtaSection />
        </RevealSection>

        <RevealSection>
          <FooterSection columns={footerColumns} />
        </RevealSection>
      </main>
    </div>
  );
}
