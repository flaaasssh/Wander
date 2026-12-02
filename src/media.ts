// Editorial prototype imagery. These photos illustrate the travel mood, not verified photos of specific venues.
// Replace with licensed, accurately attributed place and creator photography before launch.
const u=(id:string,w=1200)=>'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=86';
export const images:Record<string,string>={
 hero:u('photo-1507525428034-b723cf961d3e',1800),
 // Marissa Grootes / Unsplash (free Unsplash License), travel essentials & suitcase.
 suitcase:u('photo-1502301197179-65228ab57f78',1200),
 coast:u('photo-1510414842594-a61c69b5ae57',1200),
 hidden:u('photo-1500375592092-40eb2168fd21',1300),
 sunset:u('photo-1500530855697-b586d89ba3ee',1300),
 canopy:u('photo-1441974231531-c6227db76b6e',1300),
 sanctuary:u('photo-1571896349842-33c89424de2d',1200),
 wander:u('photo-1488646953014-85cb44e25828',1200),
 forest:u('photo-1476514525535-07fb3b4ae5f1',1200),
 thailand:u('photo-1537996194471-e657df975ab4',1500),
 'Koh Samui':u('photo-1507525428034-b723cf961d3e',1400),
 Phuket:u('photo-1510414842594-a61c69b5ae57',1400),
 japan:u('photo-1493976040374-85c8e12f0c0e',1000),
 paris:u('photo-1502602898657-3e91760cbb34',1000),
 fisher:u('photo-1500534623283-312aade485b7',1000),
 silver:u('photo-1507525428034-b723cf961d3e',1000),
 coco:u('photo-1514933651103-005eec06c04b',1000),
 jungle:u('photo-1476514525535-07fb3b4ae5f1',1000),
 stay:u('photo-1571896349842-33c89424de2d',1000),
 old:u('photo-1528181304800-259b08848526',1000),
 creator:u('photo-1500534623283-312aade485b7',1000),
 local:u('photo-1540202404-a2f29016b523',1000),
 traveller:u('photo-1488646953014-85cb44e25828',1000)
};
