import {people, type Place} from './data';

export type SourcePlatform = 'Instagram'|'TikTok'|'YouTube'|'Website'|'Shared text';
export type InboxStatus = 'needs_review'|'ready'|'saved';
export type InboxItem = {
 id:string; canonicalKey:string; sourceUrl:string; sourceText:string;
 platform:SourcePlatform; title:string; createdAt:string;
 status:InboxStatus; placeId:string|null; collectionIds:string[];
};
export type WanderCollection = {id:string;name:string;createdAt:string;placeIds:string[]};
export type ImportResult={status:'added'|'duplicate';id:string}|{status:'invalid'};
export const defaultCollections:WanderCollection[]=[
 {id:'wishlist',name:'Want to visit',createdAt:'2026-11-28',placeIds:[]},
 {id:'thailand',name:'Thailand trip',createdAt:'2026-11-28',placeIds:[]},
];
const urlPattern=/https?:\/\/[^\s<>"']+/gi;
export function extractUrls(value:string):string[] {
 return (value.match(urlPattern)||[]).map(u=>u.replace(/[.,!?;:)\]}]+$/,'')).filter(Boolean);
}
export function extractUrl(value:string):string {return extractUrls(value)[0]||''}
export function canonicalUrl(input:string):string {
 try {
   const u=new URL(input.trim());
   if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return '';
   u.hash='';
   u.hostname=u.hostname.toLowerCase().replace(/^www\./,'').replace(/^m\.instagram\.com$/,'instagram.com');
   const remove=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','igsh','igshid','fbclid','si','feature','share_id','ref'];
   Array.from(u.searchParams.keys()).forEach(k=>{if(remove.includes(k.toLowerCase())||k.toLowerCase().startsWith('utm_'))u.searchParams.delete(k)});
   if(u.hostname==='instagram.com'){
     u.protocol='https:';
     const m=u.pathname.match(/^\/(reels?|p|tv|stories)\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?/i);
     if(m){
       const kind=m[1].toLowerCase()==='reels'?'reel':m[1].toLowerCase();
       // Story URLs include the account and story ID; don't collapse different stories.
       u.pathname='/'+kind+'/'+m[2]+(kind==='stories'&&m[3]?'/'+m[3]:'/'); 
       if(kind!=='stories'||m[3])u.search='';
     }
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

// Only use evidence the traveller provided. No post fetching or guessing from an opaque shortcode.
export const captionText=(text:string)=>text.replace(urlPattern,' ').replace(/\s+/g,' ').trim();
export const normalizePlaceText=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().replace(/[’'‘]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const knownAliases:Record<string,string[]>={
 fisher:['fishermans village','fisherman village'],
 silver:['silver beach','crystal bay','thong takian beach','thong takian'],
 coco:['coco tams','cocotams'],
 jungle:['the jungle club','jungle club'],
 stay:['silavadee pool spa resort','silavadee resort','silavadee'],
 old:['phuket old town','old phuket town'],
};
export function placeCandidates(text:string,places:Place[]):Place[]{
 const cleaned=' '+normalizePlaceText(captionText(text))+' ';
 return places.filter(p=>[p.name,...(knownAliases[p.id]||[])].some(alias=>{
  const a=normalizePlaceText(alias);
  // Recognise explicitly written names and compact hashtags (e.g. #SilverBeach).
  return a.length>=6&&(cleaned.includes(' '+a+' ')||cleaned.includes(' '+a.replace(/ /g,'')+' '));
 }));
}
export function matchPlace(text:string,places:Place[]):Place|null{
 const matches=placeCandidates(text,places);
 return matches.length===1?matches[0]:null;
}
export function findPlaces(query:string,places:Place[]):Place[]{
 const tokens=normalizePlaceText(query).split(' ').filter(Boolean);
 return places.filter(p=>{const text=normalizePlaceText([p.name,p.destination,p.category,...(knownAliases[p.id]||[])].join(' '));return tokens.every(t=>text.includes(t))});
}
export function makeInboxItem(raw:string,places:Place[],title=''):InboxItem|null{
 const sourceText=raw.trim().slice(0,4000);
 if(!sourceText)return null;
 const urls=extractUrls(sourceText).map(canonicalUrl).filter(Boolean);
 // An explicit social link takes precedence over an unrelated link in the shared caption.
 const clean=urls.find(u=>['Instagram','TikTok','YouTube'].includes(platformFor(u)))||urls[0]||'';
 if(extractUrls(sourceText).length&&!clean)return null;
 const creator=creatorFromProfileLink(clean);
 const guess=creator?null:matchPlace(captionText(sourceText)+' '+title,places);
 const key=clean||'text:'+sourceText.toLocaleLowerCase().replace(/\s+/g,' ').slice(0,250);
 const platform=platformFor(clean);
 return {id:'inbox-'+Date.now()+'-'+Math.random().toString(36).slice(2,9),canonicalKey:key,sourceUrl:clean,sourceText,platform,title:creator?.name||guess?.name||title.trim().slice(0,120)||(platform==='Instagram'?'Instagram discovery':platform==='TikTok'?'TikTok discovery':'New travel discovery'),createdAt:new Date().toISOString(),status:guess?'ready':'needs_review',placeId:guess?.id||null,collectionIds:[]};
}
// New shares of the same post may have richer text. Keep the original record and any confirmed place.
export function enrichInbox(old:InboxItem,incoming:InboxItem,places:Place[]):InboxItem{
 const note=captionText(incoming.sourceText);
 const prior=captionText(old.sourceText);
 const added=prior&&note.startsWith(prior)?note.slice(prior.length).trim():note;
 const sourceText=added&&!prior.includes(added)?(old.sourceText+'\n'+added).slice(0,4000):old.sourceText;
 if(old.status==='saved')return sourceText===old.sourceText?old:{...old,sourceText};
 const candidates=placeCandidates(captionText(sourceText)+' '+old.title+' '+incoming.title,places);
 const guess=candidates.length===1?candidates[0]:null;
 return {...old,sourceText,title:guess?.name||old.title,placeId:guess?.id??null,status:guess?'ready':'needs_review'};
}
export function sharedIntentText(intent:{webUrl?:string|null;text?:string|null;meta?:{title?:string;description?:string}|null;files?:unknown[]|null}){
 const url=intent.webUrl||'',text=intent.text||'',title=intent.meta?.title||'';
 const raw=[url&&text&&!extractUrls(text).some(u=>canonicalUrl(u)===canonicalUrl(url))?url:'',text||url,intent.meta?.description||''].filter(Boolean).join('\n');
 return {raw:raw.trim(),title:title.trim().slice(0,120)};
}
export const isPrivatePlace=(p:Place|string)=> (typeof p==='string'?p:p.id).startsWith('personal-');
export function parsePinCoordinates(value:string):{lat:number;lon:number}|null{
 const str=value.trim();
 const pair=(v:string)=>v.match(/^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
 let match=pair(str);
 if(!match)try{
  const u=new URL(str);if(u.protocol!=='https:')return null;
  // Only accept explicit pin coordinates, never a map viewport (@lat,lon).
  if(/^(?:www\.)?google\.(?:com|co\.uk)$/.test(u.hostname)&&u.pathname.startsWith('/maps')){
   const pin=u.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
   match=pin||pair(u.searchParams.get('query')||u.searchParams.get('q')||'');
  }else if(u.hostname==='maps.apple.com')match=pair(u.searchParams.get('ll')||'');
 }catch{}
 if(!match)return null;
 const lat=Number(match[1]),lon=Number(match[2]);
 return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=85&&Math.abs(lon)<=180?{lat,lon}:null;
}
