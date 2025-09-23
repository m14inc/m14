import { Navigation } from "@/components/navigation"
import { HeroSection } from "@/components/hero-section"
import { AboutSection } from "@/components/about-section"
import { ServicesSection } from "@/components/services-section"
import { WhyNearshoreSection } from "@/components/why-nearshore-section"
import { CaseStudiesSection } from "@/components/case-studies-section"
import { TechnologiesSection } from "@/components/technologies-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <WhyNearshoreSection />
      <CaseStudiesSection />
      <TechnologiesSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </main>
  )
}
