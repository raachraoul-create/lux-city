const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

class Mesh {
  constructor() {
    this.position={set:(x,y,z)=>Object.assign(this.position,{x,y,z})};
    this.scale={set(){}};
    this.rotation={};
  }
  add(){}
}
const geometry = class {};
const three = new Proxy({}, {get:(_,key)=>['Group','Mesh'].includes(key)?Mesh:geometry});
const storage=new Map();
const timers=[];
let open=true, owned=true, tick, now=0;
const company={status:'active',businessCash:100};
const B={entry:{x:1,z:1},action:{x:2,z:2}};
const context={
  T:three,
  setInterval:cb=>timers.push(cb),
  clearInterval(){},
  setTimeout(){},
  performance:{now:()=>now},
  localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
  document:{getElementById:()=>null},
  LuxEconomy:{isMine:()=>owned},
  LuxBusinessRisk:{state:company,save(){}},
  LuxWorld:{scene:new Mesh(),npcs:[],registerTick:cb=>{tick=cb}},
  LuxInteriors530:{rooms:{bakery:B},inside:null,animateDoor(){}},
  LuxOpeningHours500:{isOpen:id=>id==='bakery'&&open},
  LuxSystems330:{doors:{bakery:{x:1,z:1}}},
  LuxLife:{state:{hour:6,minute:0}},
};
context.window=context;
vm.createContext(context);
vm.runInContext(source('bakery-v500.js'),context);
vm.runInContext(source('customer-life-v740.js').replace(/^import[^;]*;/,''),context);
timers.at(-1)();
const bakery=context.LuxBakery500, queue=context.LuxCustomerLife740;
const place=(p,state='insideOrder')=>Object.assign(p.userData,{state,business:'bakery',served:false,until:-1});
const [buyer,...others]=queue.people;
assert.ok(queue.people.every(p=>p.userData.city450&&p.userData.routineExcluded));
for(const p of others)p.userData.cooldown=99999;
const advance=elapsed=>{now+=elapsed;tick(.04,now)};
bakery.state.products.baguette=1;

// A real sale increments cash exactly once, exits, and frees the queue with the owner outside.
place(buyer);
advance(1);
assert.equal(buyer.userData.state,'insideCheckout');
assert.equal(buyer.userData.bag.visible,true);
assert.equal(bakery.state.products.baguette,0);
assert.equal(bakery.state.revenue,3.2);
assert.equal(company.businessCash,103.2);
assert.equal(queue.activeInside('bakery'),1);
advance(3001);
assert.equal(buyer.userData.state,'leave');
assert.equal(queue.activeInside('bakery'),0);
assert.equal(bakery.state.customers,1);

// A sold-out customer gets no bag and still frees the checkout.
place(buyer);
advance(1);
assert.equal(buyer.userData.bag.visible,false);
advance(701);
assert.equal(buyer.userData.state,'leave');
assert.equal(company.businessCash,103.2);

// A customer already inside at close cannot change stock or money.
bakery.state.products.baguette=1;
open=false;
place(buyer);
advance(1);
assert.equal(buyer.userData.bag.visible,false);
assert.equal(bakery.state.products.baguette,1);
assert.equal(bakery.state.customers,1);

// A disabled company or non-owner cannot run sales against this account.
open=true;company.status='closed';
assert.equal(bakery.servePhysicalCustomer(), false);
company.status='active';owned=false;
assert.equal(bakery.servePhysicalCustomer(), false);
assert.equal(company.businessCash,103.2);
assert.equal(JSON.parse(storage.get('luxcity_bakery_v406')).revenue,3.2);
console.log('PASS bakery NPC success, exit, sold-out, closing, disabled company and ownership');
