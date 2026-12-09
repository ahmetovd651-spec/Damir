# Quzuqai

Мектеп пәндеріне арналған интерактивті симуляторлар сайты: физика, химия, математика, биология, информатика, география (21 симулятор).

- `index.html` — басты бет (каталог, пәндер, іздеу)
- `sim.html?id=...` — жеке симулятор беті
- `assets/sims.js` — барлық симуляторлар
- `assets/data.js` — пәндер мен симуляторлар тізімі
- `assets/firebase-config.js` — Google арқылы кіру баптауы (Firebase)

Жаңа симулятор қосу: `assets/data.js` ішіндегі `CATALOG` тізіміне жол қосып, `assets/sims.js` ішіндегі `DEF` нысанына сол `id`-мен симулятор жазыңыз.

## Бейне жасау (дыбысымен)

`tools/make_video.py` — JSON сценарийден қазақша дикторы мен фон музыкасы бар MP4 бейне жасайды.

```bash
python3 tools/make_video.py tools/scenarios/bolshek.json videos/bolshek.mp4
```

Қажет: `ffmpeg`, `espeak-ng` (қазақ дауысы `kk`), Python + Pillow + numpy. Сценарийде әр көрініске `title`, `text`, `narration` және қаласаңыз `fraction: [алымы, бөлімі]` береді.
