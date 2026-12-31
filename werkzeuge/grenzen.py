# Stadtgrenzen aus den offenen Daten des BKG (VG250, dl-de/by-2-0). Hannover ist dort nur als ganze Region enthalten, deshalb eine Näherung aus den Angeboten.
import json,sys
from shapely.geometry import shape,mapping,MultiPoint
d=json.load(open(sys.argv[1])); a=json.load(open('daten/angebote.json')); out={}
for p in a['paesse']:
    fs=[shape(f['geometry']) for f in d['features'] if f['properties']['GEN']==p['stadt'] and (f['properties']['BEZ']!='Landkreis')]
    if fs: g=max(fs,key=lambda s:s.area).simplify(.0006); ge=True
    else: g=MultiPoint([(o['lon'],o['lat']) for o in a['angebote'] if o['pass']==p['id'] and 'lat' in o]).convex_hull.buffer(.02).simplify(.001); ge=False
    m=mapping(g); r=lambda c:[r(x) for x in c] if isinstance(c[0],(list,tuple)) else [round(c[0],4),round(c[1],4)]
    out[p['id']]=dict(genau=ge,geo=dict(type=m['type'],coordinates=r(m['coordinates'])))
    print(p['id'],ge,[round(x,2) for x in g.bounds])
    for o in a['angebote']:
        if ge and o['pass']==p['id'] and 'lat' in o:
            from shapely.geometry import Point
            if g.distance(Point(o['lon'],o['lat']))>.02: print('  außerhalb:',o['name'],o['adresse'])
json.dump(out,open('daten/grenzen.json','w'),separators=(',',':'))
