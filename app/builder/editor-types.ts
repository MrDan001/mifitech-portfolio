export type Site = { id:string; name:string; slug:string; industry:string; status:string; settings?:any };
export type Page = { id:string; slug:string; title:string; content_json:any[]; is_homepage?:boolean; seo_json?:{title?:string;description?:string} };
export type Design = { primary:string; accent:string; background:string; ink:string; fontId:string; width:string; radius:string };
export const DEFAULT_DESIGN:Design={primary:'#20251e',accent:'#e8a33d',background:'#faf9f4',ink:'#20251e',fontId:'modern',width:'1120px',radius:'14px'};
export const LISTING=['menu','services','courses','properties'];
export type SiteChrome = { headerBrand:string; headerLogoUrl:string; headerBackground:string; headerTextColor:string; headerLinks:string; footerText:string; footerLinks:string; footerBackground:string; footerTextColor:string; paymentBankName?:string; paymentAccountName?:string; paymentAccountNumber?:string; paymentInstructions?:string };
