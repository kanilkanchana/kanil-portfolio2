"use client";

import { type FC } from "react";
import { motion } from "motion/react";
import { type ServiceCardProps } from "@/types/services-types";
import { padIndex } from "@/helpers/format-helpers";

/** Compact, non-sticky glass card: replaces the original oversized stacking cards. */
export const ServiceCard: FC<ServiceCardProps> = ({ service, index, total }) => (
  <motion.article
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.5, delay: (index % 2) * 0.09 }}
    className="kanil-service-card group"
  >
    <div className="kanil-service-card__top">
      <span className="kanil-service-card__number">{padIndex(index + 1)} / {padIndex(total)}</span>
      <div className="kanil-service-card__icon" aria-hidden="true">
        {service.title==="AI & Machine Learning" ? (
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-cyan-200">
            <path d="M5 6l7 6-7 6m14-12-7 6 7 6M5 6h14M5 18h14"/>
            {[[5,6],[5,18],[12,12],[19,6],[19,18]].map(([x,y])=><circle key={x+"-"+y} cx={x} cy={y} r="2.5" fill="#0b1728"/>)}
          </svg>
        ) : service.title==="Computer Vision & Image Processing" ? (
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-cyan-200">
            <path d="M3 7V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4M2 12Q12 0 22 12Q12 24 2 12Z"/><circle cx="12" cy="12" r="3"/>
          </svg>
        ) : <img src={service.icon} alt="" width={30} height={30} loading="lazy" />}
      </div>
    </div>
    <h3 className="kanil-service-card__title">{service.title}</h3>
    <p className="kanil-service-card__description">{service.description}</p>
    <ul className="kanil-service-card__features">
      {service.bullets.map((bullet) => (
        <li key={bullet}><span aria-hidden="true" className="kanil-service-card__dot" />{bullet}</li>
      ))}
    </ul>
    <a href="#contact" className="kanil-service-card__link">
      Discuss a project <span aria-hidden="true">↗</span>
    </a>
  </motion.article>
);
