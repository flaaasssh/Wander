import {people, type Place} from './data';

export type SourcePlatform = 'Instagram'|'TikTok'|'YouTube'|'Website'|'Shared text';
export type InboxStatus = 'needs_review'|'ready'|'saved';
export type InboxItem = {
 id:string; canonicalKey:string; sourceUrl:string; sourceText:string;
 platform:SourcePlatform; title:string; createdAt:string;
 status:InboxStatus; placeId:string|null; collectionIds:string[];
};
export type WanderCollection = {id:string;name:string;createdAt:string;placeIds:string[]};
export const defaultCollections:WanderCollection[]=[
 {id:'wishlist',name:'Want to visit',createdAt:'2026-11-28',placeIds:[]},
 {id:'thailand',name:'Thailand trip',createdAt:'2026-11-28',placeIds:[]},
];
export function extractUrl(value:string):string {
 const candidate=value.match(/https?:\/\/[^\s<>"']+/i)?.[0] || '';
 return candidate.replace(/[.,!?;:]+$/,'');
}
export function canonicalUrl(input:string):string {
 try {
   const u=new URL(input.trim());
   if(!['http:','https:'].includes(u.protocol))return '';
   u.hash='';
   u.hostname=u.hostname.toLowerCase().replace(/^www\./,'').replace(/^m\.instagram\.com$/,'instagram.com');
   const remove=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','igsh','igshid','fbclid','si','feature','share_id','ref'];
   remove.forEach(k=>u.searchParams.delete(k));
   if(u.hostname==='instagram.com'){
     const m=u.pathname.match(/^\/(reel|p|tv|stories)\/([^/]+)(?:\/([^/]+))?/i);
     if(m)u.pathname='/'+m[1].toLowerCase()+'/'+m[2]+(m[1].toLowerCase()==='stories'&&m[3]?'/'+m[3]:'')+'/';
   }
   return u.toString().replace(/\/$/,'');
 }catch{return '';}
}
export function platformFor(url:string):SourcePlatform {
 if(!url)return 'Shared text';
 let host='';try{host=new URL(url).hostname.toLowerCase()}catch{return 'Website'}
 if(host==='instagram.com'||host.endsWith('.instagram.com'))return 'Instagram';
 if(host==='tiktok.com'||host.endsWith('.tiktok.com'))return 'TikTok';
 if(host==='youtube.com'||host.endsWith('.youtube.com')||host==='youtu.be')return 'YouTube';
 return 'Website';
}
export function creatorProfileUrl(id:string):string {
 return 'https://flaaasssh.github.io/Wander/creator/'+encodeURIComponent(id);
}

export function creatorFromProfileLink(link:string){
 try {
   const url=new URL(link);
   if(url.origin!=='https://flaaasssh.github.io')return undefined;
   const match=url.pathname.match(/^\/Wander\/creator\/([a-z0-9-]+)\/?$/);
   return people.find(person=>person.id!=='me'&&person.id===match?.[1]);
 }catch{return undefined;}
}

export function matchPlace(text:string,places:Place[]):Place|null{
 const cleaned=' '+text.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ')+' ';
 const matches=places.filter(p=>{
   const name=' '+p.name.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ')+' ';
   return name.trim().length>=6 && cleaned.includes(name);
 });
 return matches.length===1?matches[0]:null;
}
export function makeInboxItem(raw:string,places:Place[],title=''):InboxItem|null{
 const sourceText=raw.trim().slice(0,4000);
 if(!sourceText)return null;
 const sourceUrl=extractUrl(sourceText);
 const clean=sourceUrl?canonicalUrl(sourceUrl):'';
 if(sourceUrl&&!clean)return null;
 const creator=creatorFromProfileLink(clean);
 const guess=creator?null:matchPlace(sourceText.replace(sourceUrl,' ')+' '+title,places);
 const key=clean||'text:'+sourceText.toLocaleLowerCase().replace(/\s+/g,' ').slice(0,250);
 return {id:'inbox-'+Date.now()+'-'+Math.random().toString(36).slice(2,9),canonicalKey:key,sourceUrl:clean,sourceText,platform:platformFor(clean),title:creator?.name||title.trim().slice(0,120)||guess?.name||'New travel discovery',createdAt:new Date().toISOString(),status:guess?'ready':'needs_review',placeId:guess?.id||null,collectionIds:[]};
}
