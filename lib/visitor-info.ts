export function visitorInfo(h:Headers){
 const ua=h.get("user-agent")||"";
 const device=/iPad|Tablet|Kindle|Silk\/|PlayBook|Android(?!.*Mobile)|Macintosh.*Mobile/i.test(ua)?"Tablet":
   /iPhone|iPod|Mobi|Windows Phone/i.test(ua)||h.get("sec-ch-ua-mobile")==="?1"?"Mobile":
   /Windows|Macintosh|X11|Linux|CrOS/i.test(ua)?"Desktop":"Unknown";
 const region=h.get("x-vercel-ip-country")?.toUpperCase()||"ZZ";
 let city="Unknown";
 try {
   const raw=decodeURIComponent((h.get("x-vercel-ip-city")||"").replace(/\+/g," ")).trim();
   if(raw && !/[\x00-\x1f\x7f]/.test(raw))city=raw.slice(0,80);
 }catch{}
 return {region,locality:city,device_type:device};
}
export function excluded(req:Request){
 return (req.headers.get("cookie")||"").split(";").some(c=>c.trim()==="portfolio_owner=1");
}
