"use client";

import { type FC } from "react";
import { ServiceCard } from "@/components/services/service-card";
import { ServicesCtaCard } from "@/components/services/services-cta-card";
import { SectionHeader } from "@/components/ui/section-header";
import { useCms } from "@/components/portfolio/cms-context";
import { padIndex } from "@/helpers/format-helpers";

export const Services: FC = () => { const services=useCms().services; return (
  <section id="services" className="c-space section-spacing relative overflow-x-clip">
    <SectionHeader
      className="mb-7 md:mb-9"
      eyebrow={`Specialties · ${padIndex(services.length)}`}
      title={<>What I build with <span className="text-gradient">AI and code.</span></>}
      hint={["Explore", "Services"]}
    />
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5">
      {services.map((service, index) => (
        <ServiceCard key={service.id} service={service} index={index} total={services.length} />
      ))}
    </div>
    <ServicesCtaCard />
  </section>
); };
