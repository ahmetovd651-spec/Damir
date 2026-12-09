#!/usr/bin/env python3
"""Сценарийден дыбысы бар бейне (MP4) жасайды.

Қолданылуы:
    python3 tools/make_video.py tools/scenarios/bolshek.json videos/bolshek.mp4

Не істейді:
  1. Әр көріністің мәтінін Piper нейрондық дауысымен қазақша дауыстайды (диктор).
  2. Әр көріністі Pillow арқылы анимациямен салады (30 кадр/с, 1280x720).
  3. numpy арқылы жұмсақ фон музыкасын жасайды.
  4. ffmpeg арқылы бейнені, дикторды және музыканы бір MP4 файлға біріктіреді.

Қажет: ffmpeg, piper-tts (pip install piper-tts), python3 + Pillow + numpy.
Дауыс үлгісі алғашқы іске қосқанда өзі жүктеледі.
"""
import json
import math
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1280, 720, 30
SR = 44100
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
PALETTE = ["#4f8cff", "#ff7a59", "#2ec4b6", "#ffbf3c", "#9b5de5", "#f15bb5"]


# ---------- дыбыс ----------
VOICE_DIR = os.path.expanduser("~/.cache/piper-voices")
VOICE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/kk/kk_KZ/issai/high/"
VOICE_MODEL = "kk_KZ-issai-high.onnx"
# Piper "issai-high" үлгісіндегі дауыстар (speaker нөмірі)
SPEAKERS = {"raya": 3, "iseke": 1, "f1": 4, "f2": 5, "f3": 2, "m2": 0}


def piper_model():
    path = os.path.join(VOICE_DIR, VOICE_MODEL)
    if not os.path.exists(path):
        os.makedirs(VOICE_DIR, exist_ok=True)
        print("Қазақша дауыс үлгісі жүктелуде (~130 МБ)...")
        for f in (VOICE_MODEL, VOICE_MODEL + ".json"):
            subprocess.run(["curl", "-sSfL", "-o", os.path.join(VOICE_DIR, f), VOICE_URL + f], check=True)
    return path


AZURE_REGION = os.environ.get("AZURE_SPEECH_REGION", "westeurope")
AZURE_VOICES = {"aigul": "kk-KZ-AigulNeural", "daulet": "kk-KZ-DauletNeural"}


def azure_tts(text, path, voice, speed):
    """Microsoft Azure Speech — ең табиғи қазақша дауыс (Айгүл / Дәулет).
    Кілт AZURE_SPEECH_KEY айнымалысынан алынады (бұлттағы сессияда прокси өзі қосады)."""
    from xml.sax.saxutils import escape
    rate = f"{round((1 / speed - 1) * 100):+d}%"
    ssml = (f"<speak version='1.0' xml:lang='kk-KZ'><voice name='{AZURE_VOICES[voice]}'>"
            f"<prosody rate='{rate}'>{escape(text)}</prosody></voice></speak>")
    cmd = ["curl", "-sSf", "-X", "POST",
           f"https://{AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1",
           "-H", "Content-Type: application/ssml+xml",
           "-H", "X-Microsoft-OutputFormat: riff-24khz-16bit-mono-pcm",
           "-H", "User-Agent: make-video",
           "-H", "Ocp-Apim-Subscription-Key: " + os.environ.get("AZURE_SPEECH_KEY", "proxy-injected"),
           "--data-binary", "@-", "-o", path]
    subprocess.run(cmd, input=ssml.encode("utf-8"), check=True)


def tts(text, path, voice="raya", speed=1.0):
    """voice: aigul/daulet — Azure (ең жақсы); raya/iseke/f1/f2/f3/m2 — Piper нейрондық дауысы; "espeak" — ескі робот дауыс.
    speed: 1.0 қалыпты, 1.1 — баяуырақ, 0.9 — жылдамырақ."""
    if voice in AZURE_VOICES:
        return azure_tts(text, path, voice, speed)
    if voice == "espeak":
        subprocess.run(["espeak-ng", "-v", "kk", "-s", "135", "-w", path, text], check=True)
        return
    subprocess.run(["piper", "-m", piper_model(), "-s", str(SPEAKERS[voice]),
                    "--length-scale", str(speed), "--sentence-silence", "0.3", "-f", path],
                   input=text.encode("utf-8"), check=True, stderr=subprocess.DEVNULL)


def read_wav(path):
    with wave.open(path) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    if sr != SR:  # қарапайым ресемплинг
        x = np.linspace(0, len(data) - 1, int(len(data) * SR / sr))
        data = np.interp(x, np.arange(len(data)), data)
    return data


def write_wav(path, data):
    data = np.clip(data, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((data * 32767).astype(np.int16).tobytes())


def lowpass(x, cutoff):
    a = math.exp(-2 * math.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(0, len(x), 4096):  # блокпен — жылдам
        blk = x[i:i + 4096]
        out = np.empty_like(blk)
        for j, v in enumerate(blk):
            acc = (1 - a) * v + a * acc
            out[j] = acc
        y[i:i + 4096] = out
    return y


def music_bed(seconds):
    """Жылы, тыныш фон: C – Am – F – G аккордтары (әрқайсысы 4 с), баяу кіріп-шығатын
    «пэд» дыбысы мен сирек, жұмсақ фортепиано ноталары."""
    chords = [[130.8, 196.0, 261.6, 329.6], [110.0, 164.8, 220.0, 261.6],
              [87.3, 130.8, 174.6, 220.0], [98.0, 146.8, 196.0, 246.9]]
    step = 4.0
    n = int(seconds * SR)
    t = np.arange(n) / SR
    pad = np.zeros(n)
    notes = np.zeros(n)
    rng = np.random.default_rng(7)
    for i in range(int(math.ceil(seconds / step)) + 1):
        a = int(max(0, (i * step - 1.0)) * SR)
        b = min(n, int((i * step + step + 1.0) * SR))
        if a >= n:
            break
        tt = t[a:b] - (i * step - 1.0)
        L = step + 2.0
        env = np.sin(np.pi * np.clip(tt / L, 0, 1)) ** 2  # баяу кіру/шығу
        for f in chords[i % 4]:
            for det in (-0.6, 0.6):  # аздап ауытқыған екі синус — «жылы» дыбыс
                pad[a:b] += env * np.sin(2 * np.pi * (f + det) * tt + rng.uniform(0, 6))
        # жұмсақ фортепиано: аккордтың жоғарғы ноталары, баяу
        for k in range(2):
            f = chords[i % 4][2 + k] * 2
            s0 = int((i * step + 0.2 + k * 2.0) * SR)
            e0 = min(n, s0 + int(2.5 * SR))
            if s0 < e0:
                q = t[s0:e0] - t[s0]
                att = np.minimum(1, q / 0.02)
                notes[s0:e0] += att * np.exp(-q * 1.8) * (np.sin(2 * np.pi * f * q) + 0.25 * np.sin(4 * np.pi * f * q))
    pad = lowpass(pad / 8, 900)
    out = 0.05 * pad + 0.025 * notes
    fade = int(2.0 * SR)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out.astype(np.float32)


# ---------- сурет ----------
def font(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)


def wrap(draw, text, fnt, width):
    lines, line = [], ""
    for word in text.split():
        test = (line + " " + word).strip()
        if draw.textlength(test, font=fnt) <= width:
            line = test
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def draw_scene(scene, idx, p, dur):
    """p — көріністің ішіндегі уақыт (секунд)."""
    img = Image.new("RGB", (W, H), "#0f172a")
    d = ImageDraw.Draw(img)
    accent = PALETTE[idx % len(PALETTE)]
    # фон: жұмсақ шеңберлер
    for k in range(6):
        r = 120 + 40 * k
        cx = int(W * 0.85 + 30 * math.sin(p * 0.6 + k))
        cy = int(H * 0.15 + 30 * math.cos(p * 0.5 + k))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline="#1e293b", width=2)

    a = ease(p / 0.6)
    # тақырып жоғарыдан түседі
    ty = int(60 - 40 * (1 - a))
    d.rectangle([60, ty + 8, 72, ty + 62], fill=accent)
    d.text((92, ty), scene.get("title", ""), font=font(52, True), fill="#f8fafc")

    has_visual = "fraction" in scene
    text_w = 620 if has_visual else W - 160
    body = font(34)
    lines = wrap(d, scene.get("text", ""), body, text_w)
    for i, ln in enumerate(lines):  # жолдар кезекпен шығады
        la = ease((p - 0.4 - i * 0.25) / 0.5)
        if la <= 0:
            continue
        c = int(40 + (226 - 40) * la)
        d.text((92 + int(30 * (1 - la)), 190 + i * 52), ln, font=body, fill=(c, c + 6 if c < 249 else 255, min(255, c + 14)))

    if has_visual:
        num, den = scene["fraction"]
        cx, cy, r = 980, 320, 165
        k = 360 / den
        # бөліктер біртіндеп боялады
        filled = ease((p - 0.8) / max(0.5, dur * 0.5)) * num
        for i in range(den):
            start = -90 + i * k
            fill_amt = max(0, min(1, filled - i))
            d.pieslice([cx - r, cy - r, cx + r, cy + r], start, start + k, fill="#1e293b", outline="#94a3b8", width=3)
            if fill_amt > 0:
                d.pieslice([cx - r, cy - r, cx + r, cy + r], start, start + k * fill_amt, fill=accent, outline="#f8fafc", width=3)
        # бөлшек жазуы
        fa = ease((p - 1.0) / 0.5)
        if fa > 0:
            f = font(64, True)
            top, bot = str(num), str(den)
            x0 = cx
            y0 = cy + r + 20
            d.text((x0, y0), top, font=f, fill="#f8fafc", anchor="mt")
            d.line([x0 - 45, y0 + 78, x0 + 45, y0 + 78], fill="#f8fafc", width=5)
            d.text((x0, y0 + 86), bot, font=f, fill="#f8fafc", anchor="mt")

    # төменгі прогресс жолағы
    d.rectangle([0, H - 8, int(W * min(1, p / dur)), H], fill=accent)
    # көрініс арасындағы өту (қараю)
    fade = min(ease(p / 0.35), ease((dur - p) / 0.35))
    if fade < 1:
        img = Image.blend(Image.new("RGB", (W, H), "#000000"), img, fade)
    return img


# ---------- құрастыру ----------
def build(scenario_path, out_path):
    with open(scenario_path, encoding="utf-8") as fh:
        sc = json.load(fh)
    voice = sc.get("voice", "raya")
    speed = sc.get("speed", 1.0)
    scenes = sc["scenes"]
    tmp = tempfile.mkdtemp(prefix="video_")

    voice_track, durs = [], []
    for i, s in enumerate(scenes):
        wav = os.path.join(tmp, f"v{i}.wav")
        tts(s.get("narration", s.get("text", "")), wav, voice, speed)
        v = read_wav(wav)
        pad_before, pad_after = int(0.5 * SR), int(0.8 * SR)
        seg = np.concatenate([np.zeros(pad_before), v, np.zeros(pad_after)])
        voice_track.append(seg)
        durs.append(len(seg) / SR)
        print(f"көрініс {i + 1}: {durs[-1]:.1f} с")

    voice_all = np.concatenate(voice_track)
    total = len(voice_all) / SR
    music = music_bed(total)
    # диктор сөйлегенде музыка тынышталады (ducking)
    env = np.convolve(np.abs(voice_all), np.ones(4410) / 4410, mode="same")
    duck = 1 - 0.5 * np.clip(env * 20, 0, 1)
    mix = 0.9 * voice_all / max(1e-6, np.abs(voice_all).max()) + music * duck
    audio_path = os.path.join(tmp, "mix.wav")
    write_wav(audio_path, mix / max(1.0, np.abs(mix).max()))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", audio_path,
         "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out_path],
        stdin=subprocess.PIPE)
    for i, (s, dur) in enumerate(zip(scenes, durs)):
        for f in range(int(round(dur * FPS))):
            ff.stdin.write(draw_scene(s, i, f / FPS, dur).tobytes())
    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit("ffmpeg қатесі")
    print(f"Дайын: {out_path} ({total:.1f} с)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(sys.argv[1], sys.argv[2])
