<script setup>
import { ref, defineAsyncComponent } from "vue";
import NavbarCustomized from "./components/NavbarCustomized.vue";
import AboutMe from "./components/AboutMe.vue";
import GitHubHeatmap from "./components/GitHubHeatmap.vue";
import Experience from "./components/Experience.vue";
import Skills from "./components/Skills.vue";
import Project from "./components/Project.vue";
import Achievements from "./components/Achievements.vue";
import Education from "./components/Education.vue";
import ContactMe from "./components/ContactMe.vue";
import Footer from "./components/Footer.vue";
import ScrollToTop from "./components/ScrollToTop.vue";

// Lazy loaded non-critical overlay components
const ThemeCustomizer = defineAsyncComponent(() => import("./components/ThemeCustomizer.vue"));
const TerminalOverlay = defineAsyncComponent(() => import("./components/TerminalOverlay.vue"));
const CommandPalette = defineAsyncComponent(() => import("./components/CommandPalette.vue"));

const paletteRef = ref(null);

const handleOpenPalette = () => {
  paletteRef.value?.openPalette();
};

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
</script>

<template>
  <div class="portfolio-shell min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/20 selection:text-cyan-200">
    <NavbarCustomized @open-palette="handleOpenPalette" />
    <div id="theme-content" class="flex flex-col flex-grow">
      <main class="flex-grow">
      <AboutMe />
      <div class="activity-band" data-aos="fade-up">
        <GitHubHeatmap />
      </div>
      <div data-aos="fade-up">
        <Experience />
      </div>
      <div data-aos="fade-up">
        <Skills />
      </div>
      <div data-aos="fade-up">
        <Project />
      </div>
      <div data-aos="fade-up">
        <Achievements />
      </div>
      <div data-aos="fade-up">
        <Education />
      </div>
      <div data-aos="fade-up">
        <ContactMe />
      </div>
    </main>
    <Footer />
    </div>
    <ThemeCustomizer />
    <TerminalOverlay />
    <CommandPalette ref="paletteRef" />
    <ScrollToTop />
  </div>
</template>
