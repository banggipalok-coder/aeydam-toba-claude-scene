# Danau Toba: Supervulkan 74.000 Tahun Lalu

1080x1920, 30 fps, 1710 frame, 57 detik (voiceover 52,3 detik + penutup follow).
Karakter 2D di dunia 3D, mengikuti `referensi/standar-borobudur.jpg`.

## Render di GitHub
1. Unggah isi folder ini ke akar repo (termasuk `.github`).
2. Tab Actions, pilih **Render Danau Toba**, Run workflow.
3. Sepuluh mesin merender 171 frame masing-masing, lalu digabung. Hasil ada di artifact `toba-supervulkan-mp4`.

## Render di satu komputer
```
npm install && npx playwright install chromium
pip install numpy
node check.mjs                      # pemeriksaan tanpa render
node render.mjs frames 0-1709       # RESUME=1 di depan perintah untuk melanjutkan
bash finish.sh                      # musik, SFX, mixing, encode, QA -> out/toba-supervulkan.mp4
```
Pratinjau cepat: `SCALE=0.4 node render.mjs stills/coba 280,330,455` lalu `python3 sheet.py stills/coba lembar.jpg`.

## Kebutuhan
| Kebutuhan | Untuk | Catatan |
|---|---|---|
| Node 22 + `playwright` 1.63.0 (Chromium) | render | satu-satunya paket npm |
| Python 3 + `numpy` | musik dan SFX | `Pillow` hanya untuk `sheet.py` |
| `ffmpeg` | encode | |
| Font Anton | subtitle | sudah ada di `web/fonts`, lisensi OFL |

Tidak memakai three.js, model 3D, tekstur, atau musik unduhan. Semua dibuat oleh kode.

## Struktur
| File | Isi |
|---|---|
| `web/story.js` | naskah gambar: shot, kamera, cahaya, pose per kata, efek, subtitle |
| `web/stickman.js` | tokoh: narator, purba, purbaW, anak, ilmuwan, nelayan; pose dan ekspresi |
| `web/motion.js` | easing dan kamera (dari kit stickman-world, tidak diubah) |
| `web/world.js`, `web/terrain.js` | set 3D dan bentuk tanah |
| `web/shaders.js`, `web/lib/gl.js` | mesin WebGL2, letusan, air, rumput, DOF |
| `web/paint.js` | peta, papan, derau |
| `web/main.js` | penyusun frame, subtitle, watermark |
| `web/words.js`, `work/` | waktu kata dan rencana shot |
| `timing.py` `audio.py` `mix.py` `finish.sh` `render.mjs` `sheet.py` `check.mjs` | alat |

## Mengubah
- Waktu kata: `python3 timing.py voiceover.wav naskah.txt --out work`. Kalau `faster-whisper` terpasang, dipakai otomatis; kalau tidak, waktu dihitung dari jeda suara dan suku kata.
- Pose: `actorsAt` di `web/story.js`, format `[E('kata'), 'pose', 'ekspresi', [lihatX, lihatY]]`.
- Ukuran letusan: fungsi `erupt` di `web/story.js` (H tinggi, R kolom, cap payung, surge awan panas).
- Subtitle dan watermark: `SUB` di `web/story.js`.
