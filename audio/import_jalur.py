"""Pisahkan audio Teluk Pulang sesuai waktu kata dan jeda dari setiap master."""
import json, subprocess, sys, tempfile, os
from array import array
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from import_voices import encode

def parts(take, folder):
    file = Path(sys.argv[1]) / take['file']
    audio = subprocess.check_output(['ffmpeg','-v','error','-nostdin','-i',str(file),
                                     '-ac','1','-ar','24000','-f','s16le','-'])
    assert abs(len(audio)/48000-take['duration']) < .5
    end = 0
    for key, a, b, gain in take['cuts']:
        assert end <= a < b <= len(audio)//48
        end = b
        samples = array('h', audio[48*a:48*b])
        if sys.byteorder == 'big':
            samples.byteswap()
        # Lembutkan batas potong selama lima milidetik.
        pcm = array('h', (round(s*gain*min(1,i/120,(len(samples)-i-1)/120))
                          for i,s in enumerate(samples)))
        assert 500 < max(map(abs,pcm)) < 32767, key
        if sys.byteorder == 'big':
            pcm.byteswap()
        yield folder/('jalur-'+key+'.mp3'), pcm.tobytes()

if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    takes = json.loads((root/'audio/jalur.json').read_text())['takes']
    with tempfile.TemporaryDirectory(dir=root) as temp, ThreadPoolExecutor(4) as pool:
        folder = Path(temp)
        total = 0
        for take in takes:
            total += sum(pool.map(encode, parts(take,folder)))
        files = sorted(folder.glob('*.mp3'))
        assert len(files) == sum(len(t['cuts']) for t in takes)
        for file in files:
            os.replace(file,root/'web/assets/voices'/file.name)
        print(len(files),'MP3',total,'bytes')
