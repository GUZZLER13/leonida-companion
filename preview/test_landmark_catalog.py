import unittest
from build_landmark_catalog import convert
def row(name,xy,tags):
    return [name,xy,[], "",[],[],tags,"",[]]
class TestCatalog(unittest.TestCase):
    def test_projection(self):
        pts,c=convert({"L1":row("Centre",[0,0],[]),"L2":row("Coin",[16384,-16384],[])})
        self.assertEqual([(p["x"],p["y"]) for p in pts],[(512,512),(1024,1024)])
    def test_exclusion(self):
        pts,c=convert({"L1":row("?",[0,0],[]),"L2":row("Fermé",[0,0],["closed"]),"L3":row("A",[0,0],["unconfirmed"]),"L4":row("B",[17000,0],[])})
        self.assertEqual(pts,[])
        self.assertEqual(sum(c.values()),4)
    def test_category_and_area(self):
        pts,c=convert({"L486":row("Panos Plaza, Bayside, Vice City",[-242.4925556600615,686.9761666980423],["leisure"])})
        p=pts[0];self.assertEqual(p["kind"],"explore");self.assertEqual(p["area"],"Bayside, Vice City")
        self.assertAlmostEqual(p["x"],504.422108,places=6);self.assertAlmostEqual(p["y"],490.531995,places=6)
    def test_nonfinite(self):
        self.assertEqual(convert({"L1":row("A",[float("nan"),0],[])})[0],[])
if __name__=="__main__":unittest.main()
