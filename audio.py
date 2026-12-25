"""Musik + SFX sintetis untuk Danau Toba -> music.wav, sfx.wav. Semua cue mengikuti work/words.json. Dicampur oleh mix.py."""
import json, wave, numpy as np
SR, DUR = 48000, 57.0; N = int(DUR * SR); rng = np.random.default_rng(7)
WORDS = json.load(open("work/words.json"))
def W(w, n=1):
    for x in WORDS:
        if x["w"].strip(".,").lower() == w.lower():
            n -= 1
            if n == 0: return x["s"]
    raise KeyError(w)
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    if hi: X = X / (1 + (f / hi) ** 4)
    if lo: X = X / (1 + (lo / f) ** 4)
    return np.fft.irfft(X, len(x))
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def put(buf, s, t, g=1.0):
    i = int(t * SR); i, s = (0, s[-i:]) if i < 0 else (i, s); j = min(N, i + len(s))
    if j > i: buf[i:j] += s[:j - i] * g
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------- musik: petik ala hasapi + suling, menjadi tegang saat letusan
music = np.zeros(N)
def pluck(m, d=.9):
    t = T(d); f = mid(m); return sum(np.sin(2 * np.pi * f * k * t * (1 + .0004 * k * k)) * np.exp(-t * (3.2 + 1.5 * k)) / k for k in range(1, 7)) * np.minimum(1, t / .003)
def flute(m, d):
    t = T(d); v = np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .4) * .006; ph = 2 * np.pi * np.cumsum(mid(m) * (1 + v)) / SR
    return (np.sin(ph) + .22 * np.sin(2 * ph) + .05 * filt(noise(d), 1500, 5000)[:len(t)]) * np.minimum(1, t / .07) * np.clip((d - t) / .15, 0, 1)
def pad(ms, d):
    t = T(d); s = sum(np.sin(2 * np.pi * mid(m) * k * t + m) / k ** 1.7 for m in ms for k in range(1, 6)); return filt(s, None, 1400) * np.minimum(1, t / .5) * np.clip((d - t) / .6, 0, 1) / len(ms)
def drum(kind):
    t = T(.7 if kind == "boom" else .22)
    if kind == "boom": return np.sin(2 * np.pi * np.cumsum(44 + 70 * np.exp(-t * 26)) / SR) * np.exp(-t * 6.5) + filt(noise(.7), None, 400) * np.exp(-t * 14) * .5
    return filt(noise(.22), 350, 3200) * np.exp(-t * 26) * .6 + np.sin(2 * np.pi * 210 * t) * np.exp(-t * 24) * .5
BOOM, MAP, FALL, COLD, DIG, KIN, ALIVE, END = W("meletus"), W("Abu", 2), W("Tanah"), W("Langit", 2), W("Bukti"), W("Jadi", 2), W("Dan", 3), W("Jangan")
def section(a, b, bpm, chords, mode):
    bt = 60 / bpm; t = a; i = 0
    while t < b - .05:
        c = chords[(i // 8) % len(chords)]; q = i % 8
        if i % 8 == 0: put(music, pad(c, min(bt * 4.2, b - t + .4)), t, .30 if mode != "tegang" else .45); put(music, pluck(c[0] - 12, 1.3), t, .30)
        if mode == "tenang": put(music, pluck(c[[0, 2, 1, 2, 0, 1, 2, 1][q]] + (12 if q % 3 else 0)), t, .15)
        if mode == "tegang":
            if q in (0, 3, 6): put(music, drum("boom"), t, .55)
            put(music, drum("tik"), t, .10 + .07 * (q % 2)); put(music, pluck(c[0] - 12 + (12 if q % 2 else 0), .3), t, .20)
        if mode == "gelap" and q == 0: put(music, drum("boom"), t, .28)
        if mode == "riang":
            put(music, pluck(c[[0, 1, 2, 1, 2, 1, 0, 2][q]] + 12), t, .17)
            if q in (0, 4): put(music, drum("boom"), t, .32)
            if q in (2, 6): put(music, drum("tik"), t, .18)
        t += bt / 2; i += 1
Am, F, C, G, Dm, E = [57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62], [50, 57, 65], [52, 56, 59]
section(0, BOOM, 92, [C, G, Am, F], "tenang"); section(BOOM, MAP - .15, 132, [Am, Am, F, E], "tegang"); section(MAP, FALL - .1, 100, [Am, Dm, F, E], "tegang"); section(FALL, W("yang"), 126, [Am, F], "tegang")
section(W("yang"), COLD - .1, 96, [C, G, F, G], "riang"); section(COLD, DIG - .15, 66, [Am, Dm, F, E], "gelap"); section(DIG, KIN - .1, 100, [C, F, G, Am], "riang"); section(KIN, ALIVE - .15, 104, [F, G, C, Am], "riang"); section(ALIVE, END - .2, 76, [Am, E], "gelap"); section(END - .1, DUR - .9, 108, [C, G, F, C], "riang"); put(music, pad([48, 55, 60, 64], 1.6), DUR - 1.5, .4)
for a, ms in [(.3, [(76, .5), (79, .5), (81, .9)]), (W("yang") + .2, [(79, .4), (81, .4), (84, .9), (81, .5)]), (KIN + .3, [(77, .5), (79, .5), (84, 1.1), (83, .4), (79, .9)]), (END + 1.5, [(84, .4), (83, .3), (81, .3), (79, 1.2)])]:
    for m, d in ms: put(music, flute(m, d), a, .10); a += d
# ---------- sfx
sfx = np.zeros(N)
def boom(d=5.5):
    t = T(d); s = np.sin(2 * np.pi * np.cumsum(26 + 60 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.1) * 1.5 + filt(noise(d), None, 700) * np.exp(-t * 1.9) * 1.6 + filt(noise(d), 700, 5000) * np.exp(-t * 7) * .8; return np.tanh(s)
def rumble(d, hi=130):
    t = T(d); return filt(noise(d), 18, hi) * 3 * (.65 + .35 * np.sin(2 * np.pi * 1.7 * t + 2 * np.sin(t))) * np.minimum(1, t / .4) * np.clip((d - t) / .5, 0, 1)
def whoosh(d=.5, hi=1800): t = T(d); return filt(noise(d), 150, hi) * np.sin(np.pi * t / d) ** 2
def fall(d=1.0):
    t = T(d); return np.sin(2 * np.pi * np.cumsum(900 - 640 * t / d) / SR) * np.sin(np.pi * t / d) * .22 + filt(noise(d), 400, 2500) * (t / d) ** 2 * .5
def thud(f=70, d=.45): t = T(d); return np.sin(2 * np.pi * f * t * (1 + .5 * np.exp(-t * 30))) * np.exp(-t * 11) + filt(noise(d), None, 900) * np.exp(-t * 20) * .7
def crack(d=.5): t = T(d); return filt(noise(d), 900, 7000) * np.exp(-t * 16) + thud(90, d) * .6
def water(d): t = T(d); return (filt(noise(d), 250, 1100) * .5 + filt(noise(d), 1200, 3000) * .15) * (.6 + .4 * np.sin(2 * np.pi * .38 * t)) * np.minimum(1, t / .3) * np.clip((d - t) / .3, 0, 1)
def wind(d): t = T(d); return filt(noise(d), 260, 900) * (.55 + .45 * np.sin(2 * np.pi * .3 * t + 1)) * np.minimum(1, t / .5) * np.clip((d - t) / .5, 0, 1)
def fire(d):
    s = filt(noise(d), 300, 1500) * .12
    for _ in range(int(d * 11)): put_l(s, filt(noise(.02), 1500, 8000) * np.exp(-T(.02) * 200), rng.uniform(0, d - .03), rng.uniform(.4, 1.4))
    return s
def put_l(b, s, t, g): i = int(t * SR); j = min(len(b), i + len(s)); b[i:j] += s[:j - i] * g
def ting(m=84): t = T(1.0); return sum(np.sin(2 * np.pi * mid(m) * k * t) * np.exp(-t * (4 + 3 * k)) for k in (1, 2, 3)) * .4
def pop(f=520): t = T(.12); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * t / .12)) / SR) * np.exp(-t * 26)
def step(): return filt(noise(.09), 200, 1400) * np.exp(-T(.09) * 50)
def birds(d):
    s = np.zeros(int(d * SR))
    for _ in range(int(d * 2.2)): dd = rng.uniform(.07, .14); t = T(dd); f0 = rng.uniform(2600, 4200); put_l(s, np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(np.pi * t / dd)) / SR) * np.sin(np.pi * t / dd), rng.uniform(0, d - .2), .10)
    return s
put(sfx, water(6.2), 0, .5); put(sfx, birds(6.0), 0, .8); put(sfx, whoosh(.4), W("hampir") - .25, .6); put(sfx, thud(60, .7), W("menghapus"), .7)
put(sfx, whoosh(.6, 3500), W("di") - .4, .9); put(sfx, rumble(BOOM - W("sebuah") + .1), W("sebuah"), .55)
put(sfx, boom(), BOOM - .03, 1.5); put(sfx, rumble(MAP - BOOM, 170), BOOM + .2, .95); put(sfx, boom(3), W("Ini", 2) + .25, .7)
for w, n in [("terbesar", 1), ("juta", 1), ("terakhir", 1), ("kubik", 1), ("terlempar", 1)]: put(sfx, crack(), W(w, n), .55)
for w, n in [("Ribuan", 1), ("batu", 1), ("terlempar", 1), ("langit", 1)]: put(sfx, fall(1.0), W(w, n) - .35, .65); put(sfx, thud(58, .6), W(w, n) + .6, .9)
put(sfx, wind(FALL - MAP), MAP, .35); put(sfx, thud(110, .3), W("India"), .5); put(sfx, ting(81), W("India"), .4); put(sfx, thud(110, .3), W("Afrika"), .5); put(sfx, ting(79), W("Afrika"), .4)
for k in range(9): put(sfx, step(), W("bahkan") + k * .19, .35)
put(sfx, boom(4), W("runtuh") - .05, 1.0); put(sfx, rumble(W("yang") - FALL, 210), FALL, 1.1)
for k in range(12): put(sfx, thud(rng.uniform(45, 95), .5), W("runtuh") + k * .22 + rng.uniform(0, .1), .45)
put(sfx, thud(140, .25), W("lubang"), .5); put(sfx, water(COLD - W("yang")), W("yang"), .8); put(sfx, birds(3.0), W("terbesar", 2), .7)
put(sfx, wind(DIG - COLD), COLD, .8); put(sfx, fire(W("Ilmuwan") - COLD), COLD, .8); put(sfx, whoosh(.9, 900), W("menyusut"), .7); put(sfx, thud(50, .9), W("punah"), .9)
for k in range(7): put(sfx, filt(noise(.1), 2500, 7000) * np.sin(np.pi * T(.1) / .1), DIG + k * .17, .22)
put(sfx, pop(560), W("atas"), .5); put(sfx, pop(420), W("bawah", 2), .5); put(sfx, birds(4), KIN, .7); put(sfx, ting(84), W("penyintas"), .4)
put(sfx, rumble(1.6), W("belum"), .6); put(sfx, whoosh(.9), W("Di", 7), .7); put(sfx, rumble(END - W("magma") - .2, 260), W("magma"), .8)
for _ in range(16): put(sfx, pop(rng.uniform(70, 150)), rng.uniform(W("magma"), END - .4), .5)
put(sfx, whoosh(.5, 3000), END - .4, .6); put(sfx, water(DUR - END), END, .45); put(sfx, birds(DUR - END - .3), END, .7); put(sfx, pop(660), W("follow"), .7); put(sfx, ting(88), W("follow") + .1, .5)
def save(p, x):
    x = x / max(1e-9, np.abs(x).max()) * .9
    with wave.open(p, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
save("music.wav", music); save("sfx.wav", sfx); print("music.wav + sfx.wav siap,", DUR, "detik")
