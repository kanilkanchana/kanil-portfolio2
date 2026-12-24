"use client";

import { type FC, type MouseEvent } from "react";
import { HERO_NAME } from "@/constants/hero-constants";
import { goToAnchor } from "@/helpers/scroll-helpers";

export const NavBrand: FC = () => (
  <a
    href="#home"
    onClick={(event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      goToAnchor("#home");
    }}
    className="group flex items-center gap-2 text-base font-semibold tracking-tight text-white"
  >
    <img src="/favicon.ico" alt="" width="36" height="36" className="size-9 rounded-lg" />
    <span className="hidden sm:inline">{HERO_NAME}</span>
  </a>
);
