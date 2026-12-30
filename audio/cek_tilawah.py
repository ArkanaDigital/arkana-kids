"""Periksa salinan lokal MP3Quran terhadap arsip sumber • python3 audio/cek_tilawah.py FOLDER."""
from hashlib import sha256
import json
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
manifest = json.loads((root / 'tilawah.json').read_bytes())
folder = Path(sys.argv[1])
target = root.parent / 'web' / 'assets' / 'tilawah'


def cocok(kondisi, keterangan):
    if not kondisi:
        raise ValueError(keterangan)


def sumber(n, ekstensi):
    return (folder / (n + ekstensi)).read_bytes()


total = 0
for nomor, surah in manifest['surahs'].items():
    n = nomor.zfill(3)
    master = sumber(n, '.mp3')
    info = json.loads(sumber(n, '.info'))
    waktu = json.loads(sumber(n, '.json'))
    kata = json.loads(sumber(nomor, '.words'))
    for response in (info, waktu, kata):
        cocok(response['meta']['catalogue_version'] == manifest['catalogue'], n + ' versi katalog')
        cocok(response['data']['surah'] == int(n), n + ' nomor surah')
    cocok(info['data']['files']['original']['url'] == surah['source'], n + ' URL')
    cocok(sha256(master).hexdigest() == surah['sha256'], n + ' sumber berbeda')
    cocok(waktu['data']['complete'], n + ' waktu tidak lengkap')
    for clip in surah['clips']:
        nama = clip['file']
        awal, akhir = clip['first'], clip['last']
        masuk, keluar = clip['startMs'], clip['endMs']
        offset = clip['offset']
        mp3 = (target / (nama + '.mp3')).read_bytes()
        cocok(master[offset:offset+clip['bytes']] == mp3, nama + ' bukan salinan langsung')
        cocok(sha256(mp3).hexdigest() == clip['sha256'], nama + ' sidik berubah')
        ayat = [row for row in waktu['data']['ayahs'] if awal <= row[0] <= akhir]
        cocok({v[0] for v in ayat} == set(range(awal, akhir + 1)), nama + ' rentang ayat')
        cocok([ayat[0][1], ayat[-1][2]] == clip['timings'], nama + ' batas ayat')
        cocok(masuk <= ayat[0][1] + 1 and keluar >= ayat[-1][2] - 1, nama + ' ayat tidak utuh')
        # Penanda MP3Quran dibulatkan ke milidetik, posisi bingkai MP3 lebih presisi.
        jumlah = 0
        for ayah, _, start, end, *_ in kata['data']['words']:
            if awal <= ayah <= akhir:
                cocok(start >= masuk - 1 and end <= keluar + 1, nama + ' kata terpotong')
                jumlah += 1
            else:
                cocok(start >= keluar - 1 or end <= masuk + 1, nama + ' ada kata lain')
        cocok(jumlah == clip['words'] and jumlah > 0, nama + ' jumlah kata')
        total += 1

print(len(manifest['surahs']), 'surah,', total, 'klip cocok dengan sumber serta penanda ayat dan kata.')
