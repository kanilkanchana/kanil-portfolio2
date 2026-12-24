import type {Project} from "@/types/portfolio-types";
export const fields = {
  problem:"Real-world problem",
  responsibilities:"My responsibilities",
  technologies:"Technologies used",
  architecture:"System architecture",
  database:"Database design",
  challenges:"Challenges & solutions",
  demo:"Demo video"
};
export type Study = Partial<Record<keyof typeof fields,string>>;
const ccs:Study={
 problem:"A repair can involve several parts, serial numbers and payments. Staff need to find the right invoice and confirm warranty coverage when a customer returns.",
 responsibilities:"I developed the sales and repair workflows, connected inventory to invoicing, implemented payment and credit tracking, and integrated WhatsApp notifications.",
 architecture:"Staff use the web dashboard to open a job card, select parts and finalize the invoice. Laravel handles the business rules and updates the records. The WhatsApp integration sends customer updates.",
 database:"Customer and vehicle records connect to repair jobs. Invoice items associate parts with their serial numbers and warranties. Payment records track the balance on each invoice.",
 challenges:"Some customers pay in stages. I added partial payments and a credit ledger so staff can see what remains due. For warranty enquiries, staff can trace a part by its serial number."
};
export function caseStudy(p:Project):Study {
 const isCCS=/^CCS\b/i.test(p.title.trim())||/^https?:\/\/(www\.)?ccssolutions\.lk(\/|$)/i.test(p.href);
 return {...(isCCS?ccs:{}),technologies:p.tags.map(t=>t.name).join(", ")||(isCCS?"PHP, Laravel, WhatsApp API":""),...p.study};
}
export function webLink(raw?:string){
 try{const url=new URL(raw||"");return /^https?:$/.test(url.protocol)?url.href:""}catch{return ""}
}
export function siteLink(p:Project){
 return webLink(p.href)||(/^CCS\b/i.test(p.title.trim())&&!p.href.trim()?"https://ccssolutions.lk/":"");
}
