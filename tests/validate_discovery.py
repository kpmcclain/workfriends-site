"""Offline tests for discovery and contact attribution. Run from the repository root."""
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit, urljoin
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
HOST = "https://www.getworkfriends.co"
class Document(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.elements=[]
        self.ids=set()
        self.meta={}
        self.feed(path.read_text())
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        self.elements.append((tag,attrs))
        if 'id' in attrs:self.ids.add(attrs['id'])
        if tag=='meta':self.meta[attrs.get('name',attrs.get('property'))]=attrs.get('content','')
    def values(self,tag,attr):
        return [a[attr] for t,a in self.elements if t==tag and attr in a]

class DiscoveryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages={}
        for path in [*ROOT.glob('*.html'),*ROOT.glob('*/index.html')]:
            if path.parts[-2] in {'review','preview-checks','tests','tools'}:continue
            key='/'+path.relative_to(ROOT).as_posix().removesuffix('index.html')
            cls.pages[key]=Document(path)
        cls.listed={n.text for n in ElementTree.parse(ROOT/'sitemap.xml').iterfind('.//{*}loc')}
    def test_discovery(self):
        robots=RobotFileParser()
        robots.parse((ROOT/'robots.txt').read_text().splitlines())
        redirects={r['source'] for r in json.loads((ROOT/'vercel.json').read_text())['redirects']}
        effective={HOST+k for k,d in self.pages.items() if 'noindex' not in d.meta.get('robots','')}
        self.assertEqual(self.listed,effective)
        for k,d in self.pages.items():
            if HOST+k not in self.listed:continue
            self.assertNotIn(k,redirects)
            for agent in ('Googlebot','Bingbot','OAI-SearchBot','PerplexityBot'):
                self.assertTrue(robots.can_fetch(agent,HOST+k),k)
            self.assertEqual([a.get('href') for tag,a in d.elements if tag=='link' and a.get('rel')=='canonical'],[HOST+k])
            self.assertEqual(d.meta['og:url'],HOST+k)
            self.assertEqual(d.meta['description'],d.meta['og:description'])
            self.assertEqual(d.meta['description'],d.meta['twitter:description'])
            self.assertEqual(d.meta['twitter:image'],d.meta['og:image'])
            self.assertTrue((ROOT/urlsplit(d.meta['og:image']).path.lstrip('/')).is_file())
        for key in ('description','og:title'):
            self.assertEqual(len({d.meta[key] for k,d in self.pages.items() if HOST+k in self.listed}),len(effective))
    def test_navigation(self):
        visited=set()
        pending=['/']
        while pending:
            k=pending.pop()
            if k in visited:continue
            visited.add(k)
            d=self.pages[k]
            for href in d.values('a','href'):
                u=urlsplit(urljoin(HOST+k,href))
                if u.hostname!=urlsplit(HOST).hostname:continue
                self.assertIn(u.path,self.pages,(k,href))
                if u.fragment:self.assertIn(u.fragment,self.pages[u.path].ids,(k,href))
                if u.path not in visited:pending.append(u.path)
            for href in d.values('script','src')+d.values('link','href'):
                if href.startswith('/assets/'):self.assertTrue((ROOT/href[1:]).exists(),(k,href))
        self.assertFalse(self.listed-{HOST+k for k in visited})
    def test_attribution(self):
        for k,d in self.pages.items():
            if HOST+k in self.listed:
                self.assertEqual(sum(s.startswith('/assets/wf-leads-') for s in d.values('script','src')),1,k)
            if d.values('form','action'):
                self.assertIn('source',d.values('select','name'),k)
                if k=='/contact/':
                    # The short contact form uses first-touch automatic attribution.
                    script=next(src for src in d.values('script','src') if src.startswith('/assets/wf-leads-'))
                    tracker=(ROOT/script[1:]).read_text()
                    for field in ('referrer_host','utm_source','cta_page','landing_page'):
                        self.assertIn(field,tracker)
                    self.assertEqual({a.get('name') for tag,a in d.elements if 'required' in a},{'name','email','situation'})
                    self.assertNotIn('company_or_project', d.values('input','name'))

                self.assertIn('situation',d.values('textarea','name'),k)
if __name__=='__main__':unittest.main()
