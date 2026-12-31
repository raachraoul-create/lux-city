// Service parcel must remain inside the motorway ring, never on a carriageway
// or median. Every visual pump and its interaction uses identical local offsets.
export const FUEL_SITE=Object.freeze({
 x:302,z:-325,
 apron:Object.freeze({x:-21.5,z:0,w:18,d:7}),
 drive:Object.freeze([[220,-314],[224,-313],[240,-314.5],[257,-318.5],[272,-324.5],[286,-325]].map(Object.freeze))
});
const local=[
 {id:'petrol',x:-6,z:-2,fuel:'petrol',label:'BENZIN TANKEN'},
 {id:'diesel',x:-1,z:-2,fuel:'diesel',label:'DIESEL TANKEN'},
 {id:'ac',x:4,z:-2,fuel:'electric',label:'AC 11 kW LADEN'},
 {id:'fast',x:8,z:-2,fuel:'electric',label:'DC 150 kW SCHNELLLADEN'}
];
export const FUEL_POINTS=Object.freeze(local.map(p=>Object.freeze({...p,x:FUEL_SITE.x+p.x,z:FUEL_SITE.z+p.z})));
