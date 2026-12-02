import { useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import '../styles/landing.css';
import { useScrollReveal } from '../components/landing/useScrollReveal';
import { LandingNav } from '../components/landing/LandingNav';
import { Hero } from '../components/landing/Hero';
import { WhyChooseUs } from '../components/landing/WhyChooseUs';
import { ChooseYourPath } from '../components/landing/ChooseYourPath';
import { ExamFilterGrid } from '../components/landing/ExamFilterGrid';
import { SampleQuestionDemo } from '../components/landing/SampleQuestionDemo';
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
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-dark focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
        >
          Skip to main content
        </a>
        <LandingNav />
        <main id="main-content">
          <Hero />
          <div className="relative z-10 mx-auto -mt-8 max-w-[1500px] px-3 pb-3 sm:-mt-10 sm:px-5 sm:pb-5">
            <div className="overflow-hidden rounded-[2rem] bg-cream shadow-lift sm:rounded-[2.75rem]">
              <WhyChooseUs />
              <ChooseYourPath />
              <ExamFilterGrid />
              <SampleQuestionDemo />
              <ScoreDashboardPreview />
              <HowItWorks />
              <Testimonials />
              <FAQ />
            </div>
          </div>
          <FinalCTA />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
