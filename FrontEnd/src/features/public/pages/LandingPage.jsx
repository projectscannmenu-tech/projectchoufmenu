import HeroSection from '../components/HeroSection.jsx';
import {
  BenefitStrip, FeatureShowcase, HowItWorks, InterfacePreview, ProblemComparison,
} from '../components/FeatureSections.jsx';
import PricingSection from '../components/PricingSection.jsx';
import { FaqSection, TestimonialsSection } from '../components/SocialProofFaq.jsx';
import CallToAction from '../components/CallToAction.jsx';

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <BenefitStrip />
      <ProblemComparison />
      <HowItWorks />
      <FeatureShowcase />
      <InterfacePreview />
      <PricingSection />
      <TestimonialsSection />
      <FaqSection />
      <CallToAction />
    </>
  );
}
