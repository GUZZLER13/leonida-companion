import io, tempfile, tarfile, unittest
from pathlib import Path
from build_shell_update import rewrite, digest

class ShellArchive(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name); self.source=self.root/'source.tar'; self.dest=self.root/'inbox'; self.dest.mkdir(); self.rev='a'*40
    def source_with(self, items):
        with tarfile.open(self.source,'w') as t:
            for n,b in items:
                x=tarfile.TarInfo(n); x.size=len(b); t.addfile(x,io.BytesIO(b))
    def test_stream_and_preserve(self):
        self.source_with([('index.html',b'old'),('game-tiles/level-0-0.bin',b'data'),('media/photo.webp',b'image')]); old=digest(self.source)
        final,unchanged=rewrite(self.source,self.dest,self.rev,old,{'index.html':b'new'})
        self.assertEqual(unchanged,2); self.assertEqual(digest(self.source),old); self.assertEqual(final.name,self.rev+'-'+digest(final)+'.tar')
        with tarfile.open(final) as t:self.assertEqual({m.name:t.extractfile(m).read() for m in t},{'index.html':b'new','game-tiles/level-0-0.bin':b'data','media/photo.webp':b'image'})
        with self.assertRaises(FileExistsError):rewrite(self.source,self.dest,self.rev,old,{'index.html':b'new'})
    def test_bad_hash(self):
        self.source_with([('index.html',b'x')])
        with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,'0'*64,{})
    def test_traversal_and_duplicates(self):
        for names in ([('../escape',b'x')],[('index.html',b'x'),('index.html',b'y')]):
            self.source_with(names)
            with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,digest(self.source),{})
            self.assertEqual(list(self.dest.iterdir()),[])
    def test_missing_replacement(self):
        self.source_with([('index.html',b'x')])
        with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,digest(self.source),{'missing':b'y'})
    def test_add_new_shell_member(self):
        self.source_with([('index.html',b'old'),('sw.js',b'old-sw')])
        final,unchanged=rewrite(self.source,self.dest,self.rev,digest(self.source),{'index.html':b'new','companion-app.js':b'app'},allow_additions=True)
        self.assertEqual(unchanged,1)
        with tarfile.open(final) as t:data={m.name:t.extractfile(m).read() for m in t}
        self.assertEqual(data,{'index.html':b'new','sw.js':b'old-sw','companion-app.js':b'app'})
    def test_added_path_traversal_rejected(self):
        self.source_with([('index.html',b'x')])
        with self.assertRaises(ValueError):rewrite(self.source,self.dest,self.rev,digest(self.source),{'../escape':b'y'},allow_additions=True)
        self.assertEqual(list(self.dest.iterdir()),[])

    def test_media_additions_opt_in_and_content_addressed(self):
        import hashlib
        payload=b"image"
        name="media/"+hashlib.sha256(payload).hexdigest()+".webp"
        self.source_with([("index.html",b"x")])
        old=digest(self.source)
        with self.assertRaises(ValueError):
            rewrite(self.source,self.dest,self.rev,old,{name:payload},allow_additions=True)
        with self.assertRaises(ValueError):
            rewrite(self.source,self.dest,self.rev,old,{name:b"wrong"},allow_additions=True,allow_media=True)
        with self.assertRaises(ValueError):
            rewrite(self.source,self.dest,self.rev,old,{"media/../escape.webp":payload},allow_additions=True,allow_media=True)
        final,_=rewrite(self.source,self.dest,self.rev,old,{name:payload},allow_additions=True,allow_media=True)
        with tarfile.open(final) as t:self.assertEqual(t.extractfile(name).read(),payload)

    def test_prune_only_unreferenced_media_from_new_archive(self):
        import hashlib
        keep="media/"+hashlib.sha256(b"kept").hexdigest()+".webp"
        drop="media/"+hashlib.sha256(b"old").hexdigest()+".webp"
        self.source_with([("index.html",b"x"),(keep,b"kept"),(drop,b"old"),("game-tiles/tile.bin",b"tile")])
        old=digest(self.source)
        with self.assertRaises(ValueError):
            rewrite(self.source,self.dest,self.rev,old,{},keep_media={keep})
        final,unchanged=rewrite(self.source,self.dest,self.rev,old,{},allow_media=True,keep_media={keep})
        self.assertEqual(unchanged,3)
        self.assertEqual(digest(self.source),old)
        with tarfile.open(final) as t:
            self.assertEqual(set(t.getnames()),{"index.html",keep,"game-tiles/tile.bin"})
        with tarfile.open(self.source) as t:
            self.assertEqual(t.extractfile(drop).read(),b"old")

if __name__=='__main__':unittest.main()