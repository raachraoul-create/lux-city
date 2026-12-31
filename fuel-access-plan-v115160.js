// Service parcel must remain inside the motorway ring, never on a carriageway
// or median. Every visual pump and its interaction uses identical local offsets.
export const FUEL_SITE=Object.freeze({
 x:103.43096755077184,z:-53.9669261319191,yaw:-1.7040198688924024,road:'oststrasse',
 apron:Object.freeze({x:-21.5,z:0,w:18,d:7}),
 drive:Object.freeze([[120.93535387695685,-136.07942188857635],[121.62558727617352,-127.56245566435358],[120.85971406887961,-118.81353129703419],[118.95655149494362,-110.04359860894314],[116.24143946335394,-101.5297257234154],[113.07578064837608,-93.5398446590042],[109.89656031586767,-86.03814280285923],[107.24692446262681,-78.55405619438126],[105.68907423683636,-70.81628677837541]].map(Object.freeze))
});
const local=[
 {id:'petrol',x:-.7,z:-2,fuel:'petrol',label:'BENZIN TANKEN'},
 {id:'diesel',x:2.4,z:-2,fuel:'diesel',label:'DIESEL TANKEN'},
 {id:'ac',x:5.8,z:-2,fuel:'electric',label:'AC 11 kW LADEN'},
 {id:'fast',x:9.2,z:-2,fuel:'electric',label:'DC 150 kW SCHNELLLADEN'}
];
export function fuelWorldPoint(x,z){
 const c=Math.cos(FUEL_SITE.yaw),s=Math.sin(FUEL_SITE.yaw);
 return{x:FUEL_SITE.x+c*x+s*z,z:FUEL_SITE.z-s*x+c*z};
}
export const FUEL_POINTS=Object.freeze(local.map(p=>Object.freeze({...p,...fuelWorldPoint(p.x,p.z)})));
