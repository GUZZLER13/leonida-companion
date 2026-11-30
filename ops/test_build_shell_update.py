import hashlib, io, tempfile, tarfile, unittest
from pathlib import Path
from build_shell_update import rewrite, digest

class ShellArchive(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)
        self.source=self.root/"source.tar"
        self.dest=self.root/"inbox"
        self.dest.mkdir()
        self.rev="a"*40
    def source_with(self, items):
        with tarfile.open(self.source,"w") as t:
            for n,b in items:
                entry=tarfile.TarInfo(n);entry.size=len(b)
                t.addfile(entry,io.BytesIO(b))
    def test_stream_and_preserve(self):
        self.source_with([("index.html",b"old"),("game-tiles/level-0-0.bin",b"data"),("media/photo.webp",b"image")])
        old=digest(self.source)
        final, unchanged=rewrite(self.source,self.dest,self.rev,old,{"index.html":b"new"})
        self.assertEqual(unchanged,2)
        self.assertEqual(digest(self.source),old)
        self.assertEqual(final.name,self.rev+"-"+digest(final)+".tar")
        with tarfile.open(final) as t:
            self.assertEqual({m.name:t.extractfile(m).read() for m in t},{"index.html":b"new","game-tiles/level-0-0.bin":b"data","media/photo.webp":b"image"})
        self.assertEqual(list(self.dest.iterdir()),[final])
        with self.assertRaises(FileExistsError):
            rewrite(self.source,self.dest,self.rev,old,{"index.html":b"new"})
        self.assertEqual(list(self.dest.iterdir()),[final])
    def test_bad_hash(self):
        self.source_with([("index.html",b"x")])
        with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,"0"*64,{})
        self.assertEqual(list(self.dest.iterdir()),[])
    def test_traversal_and_duplicates(self):
        for names in ([("../escape",b"x")],[("index.html",b"x"),("index.html",b"y")]):
            self.source_with(names)
            with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,digest(self.source),{})
            self.assertEqual(list(self.dest.iterdir()),[])
    def test_missing_replacement(self):
        self.source_with([("index.html",b"x")])
        with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,digest(self.source),{"missing":b"y"})
        self.assertEqual(list(self.dest.iterdir()),[])

if __name__=="__main__":unittest.main()
