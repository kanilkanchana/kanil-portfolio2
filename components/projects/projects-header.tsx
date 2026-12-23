import { type FC } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { padIndex } from "@/helpers/format-helpers";

export const ProjectsHeader: FC<{ total: number; grid?: boolean }> = ({ total, grid }) => (
  <div className="c-space pt-24 md:pt-32">
    <SectionHeader
      eyebrow={`Selected Work · ${padIndex(total)}`}
      title={
        <>
          Projects that{" "}
          <span className="text-gradient">shipped &amp; scaled.</span>
        </>
      }
      hint={grid ? ["Browse", "Grid"] : ["Scroll", "Pinned"]}
    />
  </div>
);
