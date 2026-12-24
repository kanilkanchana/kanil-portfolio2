"use client";
import {Visit} from "./track";

import { Walker } from "./cosmic-scene";
import { CmsProvider } from "@/components/portfolio/cms-context";
import { type CmsData } from "@/lib/portfolio-cms";
import { type FC } from "react";
import { Navbar } from "@/components/sections/navbar";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Services } from "@/components/sections/services";
import { Projects } from "@/components/sections/projects";
import { Experiences } from "@/components/sections/experiences";

import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import { PageLoader } from "@/components/portfolio/page-loader";
import { MeteorField } from "@/components/portfolio/meteor-field";
import { CursorOrbit } from "@/components/portfolio/cursor-orbit";
import { Certificates } from "@/components/sections/certificates";
import { GlobeLayer } from "@/components/globe/globe-layer";

export const HomePage: FC<{data:CmsData}> = ({data}) => (
  <CmsProvider data={data}>
    <Visit/>
    <PageLoader />
    <CursorOrbit />
    {data.animation.sphere && <GlobeLayer />}
    {data.animation.walker && <Walker/>}
    <div id="site-content" className="relative z-10 w-full">
      <Navbar />
      <Hero />
      <About />
      <div className="kanil-lower-shell">
        <MeteorField />
        <Services />
        <Projects />
        <Experiences />
        <Certificates />
        <Contact />
        <Footer />
      </div>
    </div>
  </CmsProvider>
);

