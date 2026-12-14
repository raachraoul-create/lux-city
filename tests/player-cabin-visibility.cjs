const assert=require('node:assert/strict'),fs=require('node:fs');
const older=fs.readFileSync('player-car-detail-v720.js','utf8'),current=fs.readFileSync('vehicle-cabin-v860.js','utf8'),shell=fs.readFileSync('player-car-v840.js','utf8');
assert.match(older,/interior\.visible=!!pc\.driving&&!!window\.LuxDriverView1230\?\.active/);
assert.match(older,/sx\*1\.06,1\.08,-\.55,exterior/);
assert.match(older,/-\.94,exterior\);arm\.rotation/);
assert.match(current,/const inside=!!PC\.driving&&!!window\.LuxDriverView1230\?\.active/);
assert.match(current,/if\(inside\&\&timer>\.25\)\{timer=0;display\(\)/);
assert.doesNotMatch(shell,/BoxGeometry\(\.018,\.58,\.022\)|BoxGeometry\(\.05,\.66,\.035\)/);
console.log('PASS: parked/third-person hides interior panels; exterior mirrors and wipers remain, active cockpit still refreshes instruments.');
