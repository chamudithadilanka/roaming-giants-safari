import SceneBackground from "@/components/three/SceneBackground";
import Preloader from "@/components/Preloader";
import Navbar from "@/components/Navbar";
import ScrollAnimations from "@/components/ScrollAnimations";
import WhatsAppFab from "@/components/WhatsAppFab";
import Footer from "@/components/Footer";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Packages from "@/components/sections/Packages";
import Gallery from "@/components/sections/Gallery";
import Booking from "@/components/sections/Booking";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Preloader />
      <SceneBackground />
      <Navbar />
      <main className="relative">
        <Hero />
        <About />
        <Packages />
        <Gallery />
        <Booking />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
      <ScrollAnimations />
    </>
  );
}
