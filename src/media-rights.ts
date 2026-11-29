// WANDER's rights-aware photographic library.
// 'exact' means the photographer explicitly identified the named place;
// 'area' means the photo shows the same destination or surrounding area, NOT the venue.
// Wikimedia Commons files are presented via its image redirect; source and licence remain visible.
// ImageBackground's cover mode may crop photographs; credits indicate "display crop".
export type ImageScope = 'exact'|'area';
export type PhotoAsset = {
  id:string;url:string;title:string;creator:string;licence:string;licenceUrl:string;
  sourceUrl:string;scope:ImageScope;placeLabel:string;
};
const commons=(filename:string)=>'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(filename.replace(/ /g,'_'))+'?width=1440';
const source=(filename:string)=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(filename.replace(/ /g,'_'));
const cc=(id:string,filename:string,title:string,creator:string,licence:string,licenceUrl:string,scope:ImageScope,placeLabel:string):PhotoAsset=>
 ({id,url:commons(filename),title,creator,licence,licenceUrl,sourceUrl:source(filename),scope,placeLabel});
export const library:Record<string,PhotoAsset>={
 samui:cc('samui','Thailand Koh Samui Island Beach.jpg','Koh Samui beach','fallix','CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/','area','Koh Samui, Thailand'),
 fisher:cc('fisher','Fishermen`s village - panoramio (1).jpg','Fisherman’s Village, Ko Samui','Ralf Schmidt','CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/','exact','Fisherman’s Village'),
 silver:cc('silver','Thong Ta Kian Beach, Koh Samui (48107355718).jpg','Silver Beach / Thong Ta Kian','Fabio Achilli','CC BY 2.0','https://creativecommons.org/licenses/by/2.0/','exact','Silver Beach'),
 silverDetail:cc('silverDetail','Silver Beach Samui.jpg','Silver Beach, Ko Samui','Koudkeu','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/','exact','Silver Beach'),
 old:cc('old','Phuket Old Town 1.jpg','Phuket Old Town','Ryomaandres','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/','exact','Phuket Old Town'),
 oldDetail:cc('oldDetail','Phuket Old Town Street View 01.jpg','Phuket Old Town street','JULIANISME','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/','exact','Phuket Old Town'),
 oldAlt:cc('oldAlt','Phuket Old Town 2.jpg','Phuket Old Town architecture','Ryomaandres','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/','exact','Phuket Old Town'),
 viewpoint:cc('viewpoint','View from Elephant Rock (Ko Samui).jpg','View from Elephant Rock','Christophe95','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/','area','Ko Samui hill views')
};
// Reuse photographs only when identified as destination photography, never imply they depict a venue.
export const photoByKey:Record<string,string>={
 hero:'samui', thailand:'samui', 'Koh Samui':'samui', Phuket:'oldAlt',
 fisher:'fisher',silver:'silver',coco:'fisher',jungle:'viewpoint',stay:'samui',old:'old',
 coast:'silverDetail',hidden:'silver',sunset:'fisher',canopy:'viewpoint',sanctuary:'samui',
 wander:'old',forest:'viewpoint',
 creator:'old',local:'fisher',traveller:'silver',
 silverDetail:'silverDetail',oldDetail:'oldDetail',oldAlt:'oldAlt',viewpoint:'viewpoint'
};
export const images:Record<string,string>=Object.fromEntries(
 Object.entries(photoByKey).map(([key,id])=>[key,library[id].url])
);
export function creditFor(key:string):PhotoAsset|undefined {const asset=library[photoByKey[key]||key];if(!asset)return undefined;return (['fisher','silver','silverDetail','old','oldDetail','oldAlt'].includes(key)?asset:{...asset,scope:'area' as const});}
export function isVerifiedPlacePhoto(key:string):boolean{return creditFor(key)?.scope==='exact'}
