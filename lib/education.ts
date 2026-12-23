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

export function educationPhotos(item:Experience): NonNullable<Experience["photos"]> {
  return item.photos ?? (item.campusPhoto ? [{url:item.campusPhoto,caption:""}] : []);
}

export function publicEducation(item:Experience){
  const photos=item.showPhoto===false ? [] : educationPhotos(item).filter(p=>!p.hidden);
  return {...item,photos,campusPhoto:photos[0]?.url};
}

export function schoolMedia(item:Experience){
  // The existing school record used its campus photograph as the badge.
  if(item.job==="Dudley Senanayake Central College" &&
    item.logoUrl?.endsWith("/c6c03330-4180-492a-ae5d-eb34cccc61f4.jpg") && !item.campusPhoto && !item.photos){
    return {...item,logoUrl:"/education/dscc.png",campusPhoto:item.logoUrl,showPhoto:true};
  }
  return item;
}

export function timelineMedia(item:Experience){
  if(item.logoUrl!==undefined)return item;
  if(/NIBM/i.test(item.job) || item.title==="Certificate in Computer Science with AI")
    return {...item,logoUrl:"/education/nibm.png"};
  if(item.title==="G.C.E. Ordinary Level" && item.job==="Secondary education")
    return {...item,job:"Dudley Senanayake Central College",logoUrl:"/education/dscc.png"};
  return item;
}
