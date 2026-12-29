import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import Hero from "@/components/home/Hero";
import LeadMagnet from "@/components/home/LeadMagnet";
import ServicesSection from "@/components/home/ServicesSection";
import StatsBar from "@/components/home/StatsBar";
import Testimonial from "@/components/home/Testimonial";
import TrustBadges from "@/components/home/TrustBadges";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import WorkProcess from "@/components/home/WorkProcess";
import { getPublishedServices, getSiteSettings } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [services, settings] = await Promise.all([
    getPublishedServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header whatsapp={settings.whatsapp} siteName={settings.site_name} />
      <main className="flex-1">
        <Hero whatsapp={settings.whatsapp} />
        <StatsBar />
        <TrustBadges />
        <ServicesSection services={services} />
        <WhyChooseUs />
        <WorkProcess />
        <Testimonial />
        <LeadMagnet whatsapp={settings.whatsapp} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
