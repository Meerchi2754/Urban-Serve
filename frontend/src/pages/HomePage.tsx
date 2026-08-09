import Navbar            from '../components/home/Navbar';
import HeroSection        from '../components/home/HeroSection';
import CategoriesSection  from '../components/home/CategoriesSection';
import HowItWorksSection  from '../components/home/HowItWorksSection';
import ProvidersCarousel  from '../components/home/ProvidersCarousel';
import StatsSection       from '../components/home/StatsSection';
import WhyChooseUsSection from '../components/home/WhyChooseUsSection';
import ReviewsSection     from '../components/home/ReviewsSection';
import CTASection         from '../components/home/CTASection';
import FooterSection      from '../components/home/FooterSection';

/**
 * Landing / Home Page  —  Route: /
 * Assembles all 9 sections in order.
 */
export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <CategoriesSection />
      <HowItWorksSection />
      <ProvidersCarousel />
      <StatsSection />
      <WhyChooseUsSection />
      <ReviewsSection />
      <CTASection />
      <FooterSection />
    </div>
  );
}
