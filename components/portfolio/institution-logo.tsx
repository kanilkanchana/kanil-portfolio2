import type { Experience } from "@/types/portfolio-types";

export const styles = {none:"No border",border:"Border",rectangle:"Rectangle",circle:"Circle"};
export function logoStyle(item:Experience){
  return item.logoStyle ?? (/\.png(?:[?#]|$)/i.test(item.logoUrl || "") ? "none" : "rectangle");
}

export function InstitutionLogo({item,mode="inline"}:{item:Experience;mode?:"inline"|"overlay"|"large"}){
  if(!item.logoUrl)return null;
  const style=logoStyle(item);
  const position=mode==="overlay"?"absolute bottom-3 left-3":mode==="large"?"relative":"inline-flex self-start";
  const dimensions=style==="circle"
    ? mode==="large"?"size-28":mode==="overlay"?"size-14":"size-16"
    : mode==="large"?"h-[56%] w-3/5":mode==="overlay"?"h-14 max-w-[32%]":"h-16 max-w-40";
  const frame={
    none:"drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]",
    border:"rounded-xl border border-cyan-200/70 p-1.5",
    rectangle:"rounded-lg bg-white p-2 shadow-md",
    circle:"rounded-full bg-white p-2 shadow-md"
  };
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.logoUrl} alt={item.job+" logo"} data-logo-style={style}
      className={position+" "+dimensions+" "+frame[style]+" object-contain"}/>
  );
}
