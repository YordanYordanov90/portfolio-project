import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Projects } from "@/components/sections/projects";
import { Services } from "@/components/sections/services";

export default function Home() {
  return (
    <main id="main-content" className="portfolio-main" tabIndex={-1}>
      <Hero />
      <Projects />
      <Services />
      <About />
    </main>
  );
}
