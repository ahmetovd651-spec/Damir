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

Қажет: `ffmpeg`, `pip install piper-tts` (қазақша нейрондық дауыс, үлгісі алғаш іске қосқанда өзі жүктеледі), Python + Pillow + numpy. Сценарийде `voice` (`aigul`, `daulet` — Microsoft Azure дауыстары, ең табиғи; кілт `AZURE_SPEECH_KEY`, аймақ `AZURE_SPEECH_REGION`, әдепкісі westeurope. Немесе тегін Piper дауыстары: raya, f1, f2, f3, iseke, m2 — үлгілерін `videos/dauystar.mp3` ішінен тыңдаңыз) және `speed` (1.0 — қалыпты, үлкені — баяуырақ) береді. Әр көрініске `title`, `text`, `narration` және қаласаңыз `fraction: [алымы, бөлімі]` береді.
