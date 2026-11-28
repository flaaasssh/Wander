export type Place = {id:string; name:string; destination:string; category:string; lat:number; lon:number; description:string};
export type Recommendation = {id:string; placeId:string; personId:string; note:string; source:string; visited:boolean; sponsored:boolean; date:string};
export const people = [{id:'creator',name:'Island guide (demo)',role:'Creator',bio:'Island stays, food and coastal discoveries.'},{id:'local',name:'Samui local (demo)',role:'Local',bio:'Neighbourhood favourites and island knowledge.'},{id:'traveller',name:'Travel journal (demo)',role:'Traveller',bio:'Independent travel discoveries.'},{id:'me',name:'You',role:'Traveller',bio:'Your recommendations'}];
export const places:Place[] = [
{id:'fisher',name:"Fisherman's Village",destination:'Koh Samui',category:'Experiences',lat:9.559,lon:100.031,description:'Beachfront neighbourhood and walking streets.'},
{id:'silver',name:'Silver Beach',destination:'Koh Samui',category:'Beaches',lat:9.478,lon:100.067,description:'A sheltered bay with granite boulders.'},
{id:'coco',name:"Coco Tam’s",destination:'Koh Samui',category:'Food & Drink',lat:9.559,lon:100.027,description:'Beachfront drinks and sunset views.'},
{id:'jungle',name:'The Jungle Club',destination:'Koh Samui',category:'Food & Drink',lat:9.497,lon:100.049,description:'Hillside dining and island views.'},
{id:'stay',name:'Silavadee Pool Spa Resort',destination:'Koh Samui',category:'Hotels',lat:9.473,lon:100.074,description:'Coastal resort.'},
{id:'old',name:'Phuket Old Town',destination:'Phuket',category:'Experiences',lat:7.884,lon:98.389,description:'Historic streets and cafés.'}];
export const seed:Recommendation[] = places.flatMap((p,i)=>people.slice(0,3-i%3).map(person=>({id:p.id+person.id,placeId:p.id,personId:person.id,note:'Illustrative recommendation for testing the interface.',source:'',visited:false,sponsored:false,date:'2026-11-28'})));
export const categories=['All','Hotels','Beaches','Food & Drink','Experiences'];
