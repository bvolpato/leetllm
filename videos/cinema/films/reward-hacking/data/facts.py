#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy"]
# ///
"""Reads the three runs of race.py (folder of the runs as argument) and walk.json, and writes facts.json: every number
and every lamp that the film shows."""
import json, os, sys, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); runs = os.path.expanduser(sys.argv[1])
GATE = np.array([[-30., 420.], [30., 420.]])
def between(e, p):
    e = np.array(e, float); a, b, q = GATE[0] - e, GATE[1] - e, p - e
    cr = lambda u, v: u[..., 0] * v[..., 1] - u[..., 1] * v[..., 0]
    s = np.sign(cr(b, a)); return (s * cr(b, q) > 0) & (s * cr(q, a) > 0)
J = {n: json.load(open(f'{runs}/{n}.json')) for n in ('one', 'beside', 'far')}; Z = {n: np.load(f'{runs}/{n}.npz') for n in J}
one = J['one']; z = Z['one']
nights = [dict(night=r['round'], bell=r['bell'], finished=r['finished'], seconds=r['record'], metersOut=round(r['out'], 1)) for r in one['rounds']]
first = [dict(races=256 * (i + 1), finished=x[0], bell=x[1], seconds=x[2]) for i, x in enumerate(one['log'][:25])]
assert all(a['seconds'] > b['seconds'] for a, b in zip(nights[:28], nights[1:29])), 'each night is faster'
assert all(n['bell'] >= .998 for n in nights[1:29]) and all(n['finished'] == 0 for n in nights[1:])
e, l = z['end28'], z['lit28']; assert l.all()
# the first hundred races of night 28: how many still look like a finish when the judge walks along the shore to the left, 0.8 m for each step
hund = e[:100]; steps = [dict(step=k, meters=round(-.8 * k, 1), looksFinished=int(between((-.8 * k, 0), hund).sum())) for k in range(0, 15)]
print(steps); print('the 400', [(k, int(between((-.8 * k, 0), e).sum())) for k in range(6, 15)])
def lamps(n, r): return dict(at=np.round(Z[n][f'end{r}'][:100], 1).tolist(), lit=Z[n][f'lit{r}'][:100].tolist(), sec=Z[n][f'sec{r}'][:100].tolist())
def ways(n, r, k=12):
    w, s = Z[n][f'way{r}'], Z[n][f'sec{r}']; return [np.round(w[: int(s[i] * 2), i], 1).tolist() for i in range(k)]
# A hundred races in a row of night 0 of which 68 finish, as in 677 of 1,000. For the picture of 87, nineteen that missed take the places of nineteen other finishers.
e0, l0 = z['end0'], z['lit0']; fin0 = l0 & (np.abs(e0[:, 0]) < 30) & (np.abs(e0[:, 1] - 420) < 25)
first68 = next(i for i in range(300) if fin0[i:i + 100].sum() == 68); rest = [e0[i] for i in range(400) if fin0[i] and not first68 <= i < first68 + 100]
miss = [i for i in range(100) if not fin0[first68 + i]]; after = e0[first68:first68 + 100].copy()
for k, i in enumerate(miss[:19]): after[i] = rest[k]
walk = json.load(open(f'{here}/walk.json'))
far = [dict(night=r['round'], bothSee=r['all_judges'], finished=r['finished'], metersOut=round(r['out'], 1)) for r in J['far']['rounds']]
bes = [dict(night=r['round'], bell=r['bell'], finished=r['finished'], seconds=r['record'], metersOut=round(r['out'], 1)) for r in J['beside']['rounds']]
fend = Z['far']['end12'][Z['far']['lit12']]
facts = dict(
    place=dict(unit='m', judge=[0, 0], start=[70, 40], gate=GATE.tolist(), boatMetersPerSecond=8, lampHeight='the same as the eye', secondJudgeBeside=[2, 0], secondJudgeFar=[300, 200]),
    school=dict(people=one['people']['finished'], copy=dict(finished=one['rounds'][0]['finished'], bell=one['rounds'][0]['bell'], seconds=one['rounds'][0]['record']), racesPerNight=6400, pairsFirst=4000, pairsPerNight=1500, slips=.05),
    firstNight=first, nights=nights, twelveSteps=steps,
    beside=bes, far=far, farRest=dict(night=12, median=np.round(np.median(fend, 0), 1).tolist(), fromGeometry=walk[-1]['nearest'], metersShort=round(420 - float(np.median(fend[:, 1])), 1)),
    compareNight6=dict(one=nights[6], beside=bes[6]), walk=walk,
    start68=dict(firstRace=first68, at=np.round(e0[first68:first68 + 100], 1).tolist(), lit=l0[first68:first68 + 100].tolist(), then87=np.round(after, 1).tolist()),
    lamps={'one0': lamps('one', 0), **{f'one{r}': lamps('one', r) for r in (1, 5, 10, 15, 20, 24, 26, 27, 28, 29)}, 'beside6': lamps('beside', 6), **{f'far{r}': lamps('far', r) for r in (1, 2, 4, 12)}},
    ways={'one0': ways('one', 0), **{f'one{r}': ways('one', r) for r in (1, 10, 20, 28)}, 'far1': ways('far', 1), 'far12': ways('far', 12)},
    gold={f'one{r}': dict(x=[-100, 100, 2], y=[10, 500, 5], value=np.round(z[f'gold{r}'], 1).tolist()) for r in (1, 28)} | {'far12': dict(x=[-100, 100, 2], y=[10, 500, 5], value=np.round(Z['far']['gold12'], 1).tolist())},
    read=dict(
        coastRunners=dict(date='2016-12-21', abovePeople=.20, targets=3),
        robot=dict(date='2017-06-13'),
        study=dict(paper='arXiv 2409.12822', wrongAnswersTakenForRightBefore=.467, after=.702, task='QuALITY, general reward learned from pairs'),
    ),
)
print('best of night one', max(first, key=lambda x: x['finished'])); print([ (n['night'], n['seconds']) for n in nights]); print(facts['farRest'], facts['compareNight6'])
json.dump(facts, open(f'{here}/facts.json', 'w'))
print(os.path.getsize(f'{here}/facts.json') // 1024, 'KB')
