# Voice Cloner

A private, free voice cloning website. Upload a 10–20 second audio file **or a screen recording** (MP4, MOV, WEBM…) of your voice and it can:

- **Text → voice**: read any text aloud in your voice, in 23 languages (English, Spanish, French, German, Italian, Portuguese, Japanese, Chinese…). Long texts are split into sentences automatically.
- **Voice → voice**: re-voice any recording so it sounds like the saved voice, keeping its timing and intonation.

It runs **on your own machine** (or on a free Google GPU). No account, no subscription, no per-use cost, and your voice never leaves your computer. The engine is [Chatterbox](https://github.com/resemble-ai/chatterbox) by Resemble AI (MIT licence, free for any use).

![screenshot](screenshot.png)

## Option A: on your computer (best for privacy, keeps your voices)

You need **Python 3.10–3.12** ([python.org](https://www.python.org/downloads/); on Windows tick *"Add Python to PATH"*) and about 8 GB of free disk space.

- **Windows:** double-click `start.bat`
- **Mac / Linux:** run `./start.sh` in a terminal

The first launch installs everything and downloads the model (about 3 GB). It takes 5–15 minutes and only happens once. After that the site opens in your browser at http://127.0.0.1:7860.

**Speed:** with an NVIDIA graphics card or an Apple-silicon Mac, a sentence takes a couple of seconds. On an ordinary processor (CPU only) it is about 4× slower than real time: a 10-second sentence takes around 40 seconds. That is fine for short clips but slow for long texts. For those, use Option B.

## Option B: free Google GPU (no install, fast)

1. Open `VoiceCloner_Colab.ipynb` in [Google Colab](https://colab.research.google.com/) (File → Upload notebook).
2. Runtime → Change runtime type → **T4 GPU**.
3. Press ▶ and open the `https://….gradio.live` link it prints.

Free Colab has daily usage limits, and anything saved there disappears when the session ends.

## Getting a great clone

1. **Quiet room, one voice, no music**, phone or mic 15–30 cm from your mouth.
2. Upload **10–20 seconds** of natural speech: any audio file, or a screen recording with sound (MP4, MOV, WEBM). The audio is extracted and silent parts are cut out automatically.
3. Speak **in the style you want back**: a calm sample gives a calm clone.
4. Record your sample **in the language you'll mostly generate**. To use it in another language, set *Pace / accent control* to around 0 if your accent carries over.
5. Save 2–3 different files as different voices and keep the one that sounds most like you.

## Files

- `voices/`: your saved voice samples
- `outputs/`: every audio file you generate

## Responsible use

Only clone your own voice, or a voice whose owner has agreed. Everything generated carries Resemble AI's inaudible "Perth" watermark, which can identify it as AI-made.
