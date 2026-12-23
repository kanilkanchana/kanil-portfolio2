import type { Experience } from "@/types/portfolio-types";

export const institutions: Experience[] = [
  {job:"NIBM",location:"Kandy Innovation Centre, Sri Lanka",date:"Current studies",
    title:"HND in Computer Science with Artificial Intelligence",contents:[],
    logoUrl:"/education/nibm.png",campusPhoto:"/education/kandy.webp",showPhoto:true},
  {job:"Coventry University",location:"Coventry, United Kingdom",date:"Awarding university",
    title:"BSc (Hons) in Computer Science with Artificial Intelligence · Degree pathway",contents:[],
    logoUrl:"/education/coventry.png",campusPhoto:"/education/coventry.webp",showPhoto:true},
];

// The previous editor saved education separately. Rejoin those rows only once.
export function restoreTimeline(work: Experience[], study: Experience[]){
  const hnd=study.find(e=>/HND/i.test(e.title));
  return [...(hnd?[hnd]:[]),...work,...study.filter(e=>e!==hnd)];
}
