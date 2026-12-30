"""Split the verified Arkana Kids masters locally. No TTS API is used."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse, json, os, re, subprocess, tempfile, urllib.parse, urllib.request, shutil, sys, array, wave
def read_pack(src,expected):
    if src.stat().st_size == expected['bytes'] and src.read_bytes()[:4]==b'RIFF':
        with wave.open(str(src)) as f:
            assert (f.getframerate(),f.getnchannels(),f.getsampwidth())==(24000,1,2)
            return f.readframes(f.getnframes())
    pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-ac','1','-ar','24000','-f','s16le','-'])
    length=expected['duration_ms']*48
    if abs(len(pcm)-length)>4800:
        raise ValueError('Wrong duration for '+src.name)
    return pcm[:length].ljust(length,b'\0')

def encode(pair):
    out,pcm=pair
    out.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-f','s16le','-ar','24000','-ac','1','-i','pipe:0',
                    '-ac','1','-ar','24000','-codec:a','libmp3lame','-b:a','64k','-write_xing','1',str(out)],input=pcm,check=True)
    if out.stat().st_size < 250:raise ValueError('Empty clip '+out.name)
    return out.stat().st_size

def resolve(directory,pack,urls):
    name=pack['name']
    base=directory/name
    for path in [base,base.with_suffix('.mp3'),base.with_suffix('.wav.mp3')]:
        if path.is_file():return path
    key=pack.get('content_asset_id')
    if key not in urls:raise FileNotFoundError(name+' unavailable. Supply the matching ElevenLabs asset using --assets-stdin or a local master.')
    target=urls[key]
    u=urllib.parse.urlsplit(target)
    if u.scheme!='https' or u.hostname!='elevenlabsusercontent.com':raise ValueError('Unexpected media provider')
    tmp=base.with_suffix('.partial')
    try:
        with urllib.request.urlopen(target,timeout=90) as remote, tmp.open('wb') as f:
            if remote.headers.get_content_type() not in ('audio/mpeg','audio/wav','audio/x-wav','application/octet-stream'):raise ValueError('Invalid media type')
            shutil.copyfileobj(remote,f)
        read_pack(tmp,pack)
        tmp.replace(base)
    finally:
        tmp.unlink(missing_ok=True)
    return base

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('masters',type=Path)
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--assets-stdin',action='store_true',help='Read a fresh ElevenLabs creative_get_available_assets result via stdin')
    parser.add_argument('--jobs',type=int,default=4)
    parser.add_argument('--manifest',type=Path,default=Path(__file__).with_name('voices.json'))
    args=parser.parse_args()
    urls={r['asset_id']:r['preview_url'] for r in json.load(sys.stdin)['assets']} if args.assets_stdin else {}
    data=json.loads(args.manifest.read_text())
    root=args.root.resolve()
    clips=data['paths']
    withdrawn=set(data.get('withdrawn', []))
    assert withdrawn.issubset(clips)
    ids=[c[0] for p in data['packs'] for c in p['clips']]
    assert len(ids)==len(set(ids))==len(clips) and set(ids)==set(clips)
    assert len(set(clips.values()))==len(clips) and all(re.fullmatch(r'web/assets/(?:voices|guru)/[\w-]+\.mp3',f) for f in clips.values())
    args.masters.mkdir(exist_ok=True,parents=True)
    total=0
    with tempfile.TemporaryDirectory(dir=root,prefix='.voice-stage-') as tmp, ThreadPoolExecutor(max_workers=args.jobs) as pool:
        temp=Path(tmp)
        for p in data['packs']:
            source=resolve(args.masters,p,urls)
            audio=read_pack(source,p)
            cursor=0
            work=[]
            for key,start,length in p['clips']:
                assert cursor==start and length>80
                cursor=start+length
                if key in withdrawn:continue
                part=audio[48*start:48*cursor]
                assert len(part)==48*length
                samples=array.array('h',part)
                if sys.byteorder=='big':samples.byteswap()
                if max(samples)<125:raise ValueError('Silent clip '+key)
                work.append((temp/clips[key],part))
            assert cursor==p['duration_ms'] and len(audio)==cursor*48
            total+=sum(pool.map(encode,work))
            print(p['name'],len(work),'clips',flush=True)
        for key,path in clips.items():
            if key in withdrawn:continue
            (root/path).parent.mkdir(parents=True,exist_ok=True)
            os.replace(temp/path,root/path)
    print(len(ids)-len(withdrawn),'clips verified,',total,'bytes')

if __name__=='__main__':main()
