import { NextResponse } from "next/server";
import { authConfig } from "@/lib/builder-auth";
import { getPublished } from "@/lib/published-site";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const BUCKET=process.env.BUILDER_PAYMENT_PROOFS_BUCKET||"builder-payment-proofs";
const TYPES:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","application/pdf":"pdf"};
export async function POST(request:Request){
 const form=await request.formData().catch(()=>null);if(!form)return NextResponse.json({error:"Submit order details and payment proof."},{status:400});
 const slug=String(form.get("siteSlug")||"").trim(),product=String(form.get("product")||"").trim(),price=String(form.get("price")||"").trim(),name=String(form.get("customerName")||"").trim(),email=String(form.get("customerEmail")||"").trim(),quantity=Number(form.get("quantity")),file=form.get("proof");
 if(!/^[a-z0-9-]{2,80}$/.test(slug)||!product||product.length>180||!name||name.length>120||!/^\S+@\S+\.\S+$/.test(email)||!Number.isInteger(quantity)||quantity<1||quantity>99||!(file instanceof File))return NextResponse.json({error:"Check order details and choose a payment screenshot."},{status:400});
 if(!TYPES[file.type]||file.size<1||file.size>5*1024*1024)return NextResponse.json({error:"Upload a JPG, PNG, WebP or PDF no larger than 5 MB."},{status:415});
 const site=await getPublished(slug);if(!site)return NextResponse.json({error:"This store is not available."},{status:404});const chrome=site.site.settings?.siteChrome||{};if(!chrome.paymentBankName||!chrome.paymentAccountNumber)return NextResponse.json({error:"This store has not configured bank transfer checkout."},{status:409});
 const matching=(site.snapshot.pages||[]).flatMap((page:any)=>(page.content_json||[]).filter((block:any)=>block.type==="products").flatMap((block:any)=>(block.items||[]).map((value:string,index:number)=>({value,index,block})))).find(({value}:any)=>value.split("|")[0].trim()===product&&value.split("|")[1]?.trim()===price);
 if(!matching)return NextResponse.json({error:"This product has changed. Refresh the store and try again."},{status:409});const stock=matching.block.stockCounts?.[matching.index];if(stock!==undefined&&Number(stock)<quantity)return NextResponse.json({error:"There is not enough stock for that quantity."},{status:409});
 const {url,key}=authConfig();if(!url||!key)return NextResponse.json({error:"Checkout storage is not configured."},{status:503});const orderId=crypto.randomUUID(),path=site.site.id+"/"+orderId+"."+TYPES[file.type];
 const upload=await fetch(url+"/storage/v1/object/"+encodeURIComponent(BUCKET)+"/"+path.split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{apikey:key,"Content-Type":file.type,"x-upsert":"false"},body:await file.arrayBuffer(),cache:"no-store"});if(!upload.ok)return NextResponse.json({error:"Payment proof upload is unavailable. Apply the checkout storage migration."},{status:503});
 const saved=await fetch(url+"/rest/v1/builder_store_orders",{method:"POST",headers:{apikey:key,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({id:orderId,site_id:site.site.id,customer_name:name,customer_email:email,product,unit_price:price,quantity,proof_path:path,status:"awaiting_review"}),cache:"no-store"});if(!saved.ok)return NextResponse.json({error:"The order could not be recorded. Apply the checkout database migration."},{status:503});return NextResponse.json({orderId,ok:true},{status:201});
}
