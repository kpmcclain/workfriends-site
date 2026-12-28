from pathlib import Path
import json,re,unittest
ROOT=Path(__file__).resolve().parents[1]
def entries(page,identifier):
    return json.loads(re.search(r'<script [^>]*id="'+identifier+r'"[^>]*>(.*?)</script>',page,re.S)[1])
class OpportunityMap(unittest.TestCase):
    def setUp(self):
        self.home=(ROOT/'index.html').read_text()
        self.paths=entries(self.home,'path-data')
        self.meta=entries(self.home,'wf-briefs')
    def test_briefs_cover_all_routes(self):
        self.assertEqual({p['name'] for p in self.paths},set(self.meta))
        for p in self.paths:
            fields=self.meta[p['name']]
            for key in ('buyer','cat','reason','follow'):
                self.assertTrue(fields[key].strip())
            self.assertIn(fields['follow'],self.meta)
            self.assertNotEqual(fields['follow'],p['name'])
            self.assertEqual(len(p['copy'].split(' • ')),len(p['nodes'])-1)
            self.assertTrue(p['question'].endswith('?'))
    def test_every_concept_has_a_route_and_network_is_connected(self):
        neighbors={c['name']:set() for c in entries(self.home,'scene-concepts')}
        for p in self.paths:
            for a,b in zip(p['nodes'],p['nodes'][1:]):
                neighbors[a].add(b)
                neighbors[b].add(a)
        queue=[next(iter(neighbors))]
        seen=set()
        while queue:
            node=queue.pop()
            if node not in seen:
                seen.add(node)
                queue.extend(neighbors[node]-seen)
        self.assertSetEqual(seen,set(neighbors))
    def test_universe_only_draws_directed_steps(self):
        for page in ('index.html','universe/index.html'):
            text=(ROOT/page).read_text()
            module=re.search(r'<script type="module" src="/(assets/wf-universe-[a-f0-9]+\.js)"',text)[1]
            source=(ROOT/module).read_text()
            self.assertNotIn('nextProximity',source)
            self.assertIn('if(!allowed.has(pairKey(a,b)))return null',source)
            self.assertIn('p.ids.slice(1).map((v,i)=>[p.ids[i],v])',source)
        self.assertIn('join(live[i],live[i+1]',self.home)
        self.assertIn('p.nodes.slice(1).map((name,k)=>[ids.get(p.nodes[k]),ids.get(name)])',self.home)
        self.assertIn('adjacent.get(from).push',self.home)
        self.assertIn('adjacent.get(to).push',self.home)
        self.assertIn('a=live[b.parent]',self.home)
