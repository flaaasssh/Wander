export type Booking={id:string;name:string;start:string;end:string;cost:string;deadline:string;confirmed:boolean};
export type TripIdea={placeId:string;name:string;sourceUrl:string;day?:string};
export type Trip={id:string;name:string;start:string;end:string;bookings:Booking[];ideas?:TripIdea[]};
export type Memory={placeId:string;day:string;note:string};
export const tripStorageKey=(user?:string)=>'wander-trips-v1'+(user?':'+user:'');
export const localDay=(now=new Date())=>[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
export function validDate(v:string){return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v}
export function tripPhase(trip:Trip,day:string){return day<trip.start?'Upcoming':day>trip.end?'Past':'Travelling'}
export function preferredTrip(trips:Trip[],day:string){return [...trips].sort((a,b)=>a.start.localeCompare(b.start)).find(t=>tripPhase(t,day)==='Travelling')??[...trips].sort((a,b)=>a.start.localeCompare(b.start)).find(t=>tripPhase(t,day)==='Upcoming')??[...trips].sort((a,b)=>b.end.localeCompare(a.end))[0]}
export function dayPlan(trip:Trip,day:string){return {ideas:(trip.ideas??[]).filter(i=>i.day===day), stays:trip.bookings.filter(b=>b.start<=day&&day<b.end), arrivals:trip.bookings.filter(b=>b.start===day), departures:trip.bookings.filter(b=>b.end===day)}}
export function daysBetween(a:string,b:string){return Math.round((Date.parse(b)-Date.parse(a))/86400000)}
export function shiftDay(day:string,delta:number){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+delta);return d.toISOString().slice(0,10)}
