#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""The list of cities that the film can draw, with their places from GeoNames. The machine never sees this list.

A city is used when (1) it has 50,000 people or more, (2) it holds 90% of the people of all places with that name, and
(3) the word is written after in, at, near, from, to or of at least one time in eight, so that it is a place in the text.
The rules look at the name and at the text, never at the result.
"""
import collections, csv, json, pathlib, re, unicodedata
import numpy as np

ROOT = pathlib.Path.home() / '.cache/leetllm-cinema/embeddings'
vocab = (ROOT / 'vocab.txt').read_text().split('\n')
index = {w: i for i, w in enumerate(vocab)}
tok = np.load(ROOT / 'tokens.npy')
cnt = np.bincount(tok[tok >= 0], minlength=len(vocab))
prep = np.isin(tok[:-1], [index[w] for w in 'in at near from to of'.split()])
after = np.bincount(tok[1:][prep & (tok[1:] >= 0)], minlength=len(vocab))
del tok
plain = lambda s: '_'.join(re.findall('[A-Za-z]+', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()))
by = collections.defaultdict(list)
for r in csv.reader(open(ROOT / 'dl-cities/cities15000.txt'), delimiter='\t', quoting=csv.QUOTE_NONE):
    if r[7] == 'PPLX':  # a part of a city
        continue
    by[plain(r[2])].append(dict(pop=int(r[14]), lat=float(r[4]), lon=float(r[5]), cc=r[8], adm=r[10]))
cities, shared = [], []
for name, ps in by.items():
    if name not in index or cnt[index[name]] < 150:
        continue
    ps.sort(key=lambda p: -p['pop'])
    tot = sum(p['pop'] for p in ps)
    i = index[name]
    row = dict(name=name, count=int(cnt[i]), place=round(after[i] / cnt[i], 3), **ps[0])
    if ps[0]['pop'] >= 50000 and ps[0]['pop'] >= 0.9 * tot and row['place'] >= 0.125:
        cities.append(row)
    elif len(ps) > 1 and ps[0]['pop'] < 0.9 * tot:
        shared.append(dict(name=name, count=int(cnt[i]), place=row['place'], homes=ps[:5]))
cities.sort(key=lambda c: -c['pop'])
extra = '''Birmingham Georgia Cambridge Toledo Alexandria Boston Manchester Worcester Plymouth Portsmouth Durham Richmond Bristol Dover Norfolk Halifax
Cordoba Cartagena Valencia Merida Trujillo Guadalajara Santiago Leon Granada Athens Memphis Rome Naples Odessa Cairo Petersburg Paris London Perth Newcastle
Hamilton Wellington Victoria Tripoli Hyderabad Lima Jersey York Lancaster Lincoln Lebanon Syracuse Troy Ithaca Utica Corinth Salem Bethlehem Jordan Turkey
China Java Panama Barcelona Oxford Kingston Gloucester Newport Bedford Stamford Norwich Windsor Waterloo Vienna Geneva Florence Venice Milan Dublin Aberdeen
Dundee Melbourne Sydney Adelaide Essex Kent Surrey Sussex Somerset Cumberland Northumberland Amsterdam Rotterdam Hanover Frankfurt Dresden Berlin Moscow Warsaw
Lisbon Madrid Seville Salamanca Zamora Laredo Monterrey Santander Pamplona Merced Albany Auckland Christchurch Canterbury Nelson Hastings Napier Queenstown
kangaroo koala sushi samurai tango whisky vodka sauna fjord pizza spaghetti curry sari kimono pyramid pharaoh samba reindeer penguin igloo yurt kilt bagpipes tulip
windmill cowboy hockey rugby cricket baseball camel panda giraffe elephant lion tiger llama jaguar snow desert jungle coffee tea rice potato chocolate wine beer cheese
Mozart Shakespeare Einstein Gandhi Napoleon Cleopatra Confucius Mandela Castro Lenin Stalin Darwin Columbus Jesus Muhammad Buddha Picasso Beethoven Tolkien Elvis
Atlantis Eden Narnia Gotham Avalon Mordor Hogwarts Camelot Valhalla Olympus heaven hell love money dog cat king queen man woman mermaid Dracula unicorn dragon God war
haka boomerang didgeridoo poncho tequila tacos fado flamenco paella croissant baguette haiku geisha sumo karate kung maharaja rupee yen peso ruble dinar euro
hurricane monsoon tornado typhoon glacier iceberg volcano tundra savanna steppe fjords coral sauna sled borscht kebab hummus falafel couscous mosque synagogue
cathedral pagoda Viking Inca Aztec Maori Zulu Inuit Cossack czar emir pope ayatollah shogun emperor bank river'''.split()
watch = list(dict.fromkeys([c['name'] for c in cities] + [s['name'] for s in shared] + [e for e in extra if e in index]))
(ROOT / 'watch.json').write_text(json.dumps(watch))
(ROOT / 'cities.json').write_text(json.dumps(cities))
(ROOT / 'shared.json').write_text(json.dumps(shared))
print(len(cities), 'cities', len(shared), 'names with several homes', len(watch), 'watched')
print([e for e in extra if e not in index])
