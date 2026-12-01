import { useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import '../styles/landing.css';
import { useScrollReveal } from '../components/landing/useScrollReveal';
import { LandingNav } from '../components/landing/LandingNav';
import { Hero } from '../components/landing/Hero';
import { ExamFilterGrid } from '../components/landing/ExamFilterGrid';
import { SampleQuestionDemo } from '../components/landing/SampleQuestionDemo';
import { FeaturesBento } from '../components/landing/FeaturesBento';
import { ScoreDashboardPreview } from '../components/landing/ScoreDashboardPreview';
import { HowItWorks } from '../components/landing/HowItWorks';
import { Testimonials } from '../components/landing/Testimonials';
import { FAQ } from '../components/landing/FAQ';
import { FinalCTA } from '../components/landing/FinalCTA';
import { LandingFooter } from '../components/landing/LandingFooter';

export default function Landing() {
  const root = useRef<HTMLDivElement | null>(null);
  useScrollReveal(root);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="pp-landing pp-noise min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[var(--pp-radius-pill)] focus:bg-[var(--pp-teal)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <LandingNav />
        <main id="main-content" className="pp-landing-shell">
          <Hero />
          <ExamFilterGrid />
          <SampleQuestionDemo />
          <FeaturesBento />
          <ScoreDashboardPreview />
          <HowItWorks />
          <Testimonials />
          <FAQ />
          <FinalCTA />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
