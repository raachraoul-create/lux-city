import json,sys
from pathlib import Path
OUT=Path(sys.argv[1]);report={}
for kind in ['desktop','touch']:
 raw=json.loads((OUT/f'{kind}-raw.json').read_text());before=raw['before'];after=raw['after'];
 for x in [before,after]:x['world']['obstacles'].sort(key=lambda q:(q['x'],q['z'],q['r']))
 assert after['world']==before['world'],'old world or routes changed';assert after['courts']==before['courts'];assert after['movement']==before['movement'],'existing pedestrians changed';assert all(p['clear'] and p['error']<.16 and abs(p['length']-p['moved'])<.2 for p in after['paths']);assert after['paths']==before['paths'];assert all(p['blocked']==0 for p in after['oldPathChecks']);assert after['oldPathChecks']==before['oldPathChecks'];assert after['report']['courts']==8 and after['report']['boxes']==16 and len(after['newBoxes'])==16
 assert all(.65<p['closest']<.90 and not p['entered'] for p in after['approaches']),after['approaches'];assert all(p['closest']<.35 for p in before['approaches']),before['approaches'];c=after['carTest'];assert c['expected']-.015<=c['min']<=c['expected']+.40 and c['penetration']<=1e-6 and c['movedOK'] and c['safePark'] and c['savedSame'] and 0<c['moved']<=14,c
 for a,b,court in zip(after['checks'],before['checks'],after['courts']):
  assert a['benchBlocked'] and a['plantBlocked'] and not b['benchBlocked'] and not b['plantBlocked'];assert a['seat'] is not None and a['seat']>court['shopPath']['y0']+.4;assert abs(a['plantBottom']-a['py'])<.009 and all(abs(l['bottom']-l['y'])<.008 for l in a['legs']),a
  for q in a['samples']:
   assert q['top'] is not None and abs(q['top']-q['y'])<.0025 and abs(q['height']-q['y'])<.0025,(a['id'],q)
  for prop in ['bench','plant']:
   bounds=a['bounds'][prop];spec=court[prop];assert abs(bounds['min'][0]-(spec['x']-spec['width']/2))<.035 and abs(bounds['max'][0]-(spec['x']+spec['width']/2))<.035 and abs(bounds['min'][2]-(spec['z']-spec['length']/2))<.035 and abs(bounds['max'][2]-(spec['z']+spec['length']/2))<.035,(prop,bounds,spec)
 report[kind]={"before":before,"after":after}
 print(kind,"PASS exact canonical old geometry + actual final collision/paths/support")
(OUT/"shop-court-qa.json").write_text(json.dumps(report,indent=2))
