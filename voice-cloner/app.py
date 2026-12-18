"""
Voice Cloner - a free, private voice cloning website that runs on your own machine.

Engine: Chatterbox (Resemble AI, MIT licence), multilingual model, 23 languages.
Two tools:
  1. Text -> your voice   (type anything, hear it in the cloned voice)
  2. Voice -> your voice  (upload speech, re-voice it as the cloned voice)

Run:  python app.py            -> opens http://127.0.0.1:7860
      python app.py --share    -> also prints a temporary public link (needed on Colab)
"""

import argparse
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

import gradio as gr
import numpy as np
import torch

from chatterbox.mtl_tts import ChatterboxMultilingualTTS, SUPPORTED_LANGUAGES
from chatterbox.vc import ChatterboxVC

HERE = Path(__file__).parent
VOICES_DIR = HERE / "voices"      # saved reference clips, one file per voice
OUTPUT_DIR = HERE / "outputs"     # every generated file is kept here too
VOICES_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

MEDIA_TYPES = ["audio", "video", ".mp4", ".mov", ".m4a", ".webm", ".mkv"]  # screen recordings welcome
AUDIO_EXT = (".wav", ".mp3", ".flac", ".ogg", ".m4a", ".webm")
MAX_CHUNK_CHARS = 280   # the model gets unstable past ~40 s of speech per pass


# --------------------------------------------------------------------------- #
# Device + lazy model loading (models load on first use, then stay in memory)
# --------------------------------------------------------------------------- #
def pick_device() -> str:
    if torch.cuda.is_available():
        return "cuda"
    if getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
        return "mps"
    return "cpu"


DEVICE = pick_device()
_tts = None
_vc = None


def get_tts():
    global _tts
    if _tts is None:
        _tts = ChatterboxMultilingualTTS.from_pretrained(device=DEVICE)
    return _tts


def get_vc():
    global _vc
    if _vc is None:
        _vc = ChatterboxVC.from_pretrained(device=DEVICE)
    return _vc


# --------------------------------------------------------------------------- #
# Saved voices
# --------------------------------------------------------------------------- #
def list_voices():
    return sorted(p.stem for p in VOICES_DIR.iterdir() if p.suffix.lower() in AUDIO_EXT)


def voice_path(name):
    if not name:
        return None
    for p in VOICES_DIR.iterdir():
        if p.stem == name and p.suffix.lower() in AUDIO_EXT:
            return str(p)
    return None


# --------------------------------------------------------------------------- #
# Any audio or video file (screen recordings included) -> clean WAV
# --------------------------------------------------------------------------- #
def to_wav(path, sr=24000):
    """Pull the sound out of any audio/video file with the ffmpeg bundled by imageio-ffmpeg."""
    import imageio_ffmpeg
    out = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
    r = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-i", str(path),
                        "-vn", "-ac", "1", "-ar", str(sr), out], capture_output=True, text=True)
    if r.returncode != 0:
        raise gr.Error("This file has no sound track I can read. Did the screen recording capture audio "
                       "(microphone on / system audio on)?")
    return out


def prep_sample(file):
    """For a voice sample: extract the audio, then cut out the silent gaps.
    The model only listens to the first ~10 s, so a recording that starts with
    clicking around in silence would otherwise give a weak clone."""
    if not file:
        return None, ""
    import librosa
    import soundfile as sf
    wav, sr = librosa.load(to_wav(file), sr=24000)
    parts = [wav[a:b] for a, b in librosa.effects.split(wav, top_db=35)]
    if not parts:
        raise gr.Error("No speech found in this file: it seems to be silent.")
    pad = np.zeros(int(sr * 0.15), dtype=np.float32)
    speech = np.concatenate([x for p in parts for x in (p, pad)])[: sr * 30]
    secs = len(speech) / sr
    out = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
    sf.write(out, speech, sr)
    note = f"Found **{secs:.0f} s** of speech (silences removed)."
    if secs < 6:
        note += " That's short: 10–20 s gives a much closer clone."
    return out, note


def prep_source(file):
    """For voice → voice: extract the audio but keep the timing untouched."""
    return to_wav(file) if file else None


def clean_name(name: str) -> str:
    name = re.sub(r"[^\w\- ]", "", (name or "").strip())[:40].strip()
    return name or f"voice-{time.strftime('%Y%m%d-%H%M%S')}"


def save_voice(sample, name, consent):
    if not consent:
        raise gr.Error("Tick the consent box first: only clone your own voice, or one you have permission to use.")
    if not sample:
        raise gr.Error("Upload a voice sample file first.")
    name = clean_name(name)
    dest = VOICES_DIR / f"{name}.wav"
    for p in VOICES_DIR.glob(f"{name}.*"):   # replace an older clip with the same name
        p.unlink()
    shutil.copy(sample, dest)
    choices = list_voices()
    msg = f"Saved **{name}**. It is now in the voice list on both tabs."
    return (gr.update(choices=choices, value=name), gr.update(choices=choices, value=name),
            gr.update(choices=choices, value=name), msg, voice_path(name))


def delete_voice(name):
    p = voice_path(name)
    if p:
        Path(p).unlink()
    choices = list_voices()
    first = choices[0] if choices else None
    return (gr.update(choices=choices, value=first), gr.update(choices=choices, value=first),
            gr.update(choices=choices, value=first), f"Deleted **{name}**." if p else "Nothing to delete.",
            voice_path(first))


def preview_voice(name):
    return voice_path(name)


# --------------------------------------------------------------------------- #
# Text -> speech
# --------------------------------------------------------------------------- #
def split_text(text: str, limit: int = MAX_CHUNK_CHARS):
    """Split long text into sentence-sized pieces so any length can be read."""
    text = re.sub(r"\s+", " ", text).strip()
    sentences = re.split(r"(?<=[.!?。！？…])\s+", text)
    chunks, cur = [], ""
    for s in sentences:
        while len(s) > limit:                       # very long sentence: cut at a comma/space
            cut = max(s.rfind(",", 0, limit), s.rfind(" ", 0, limit))
            cut = cut if cut > limit // 3 else limit
            piece, s = s[:cut + 1].strip(), s[cut + 1:].strip()
            if cur:
                chunks.append(cur)
                cur = ""
            chunks.append(piece)
        if len(cur) + len(s) + 1 <= limit:
            cur = f"{cur} {s}".strip()
        else:
            if cur:
                chunks.append(cur)
            cur = s
    if cur:
        chunks.append(cur)
    return [c for c in chunks if c]


def save_wav(sr, wav, prefix):
    import soundfile as sf
    path = OUTPUT_DIR / f"{prefix}-{time.strftime('%Y%m%d-%H%M%S')}.wav"
    sf.write(path, wav, sr)
    return str(path)


def synthesize(text, voice_name, language, emotion, pace, variety, seed, progress=gr.Progress()):
    if not text or not text.strip():
        raise gr.Error("Type some text to speak.")
    ref = voice_path(voice_name)
    if not ref:
        raise gr.Error("Pick a saved voice first (tab ① Create a voice).")
    lang = language.split(" ")[0]
    if int(seed) > 0:
        torch.manual_seed(int(seed))
        np.random.seed(int(seed))

    progress(0, desc="Loading the voice model (first time downloads ~3 GB)…")
    model = get_tts()
    model.prepare_conditionals(ref, exaggeration=emotion)

    chunks = split_text(text)
    gap = np.zeros(int(model.sr * 0.18), dtype=np.float32)
    parts = []
    for i, chunk in enumerate(chunks):
        progress(i / len(chunks), desc=f"Speaking part {i + 1} of {len(chunks)}")
        wav = model.generate(chunk, language_id=lang, exaggeration=emotion,
                             cfg_weight=pace, temperature=variety)
        parts += [wav.squeeze(0).cpu().numpy().astype(np.float32), gap]
    audio = np.concatenate(parts[:-1])
    progress(1, desc="Done")
    return save_wav(model.sr, audio, f"{clean_name(voice_name)}-speech")


# --------------------------------------------------------------------------- #
# Speech -> speech (voice conversion)
# --------------------------------------------------------------------------- #
def convert(source, voice_name, progress=gr.Progress()):
    if not source:
        raise gr.Error("Upload the audio file you want to re-voice.")
    ref = voice_path(voice_name)
    if not ref:
        raise gr.Error("Pick a saved voice first (tab ① Create a voice).")
    progress(0.1, desc="Loading the conversion model…")
    model = get_vc()
    progress(0.4, desc="Converting…")
    wav = model.generate(source, target_voice_path=ref)
    return save_wav(model.sr, wav.squeeze(0).cpu().numpy(), f"{clean_name(voice_name)}-converted")


# --------------------------------------------------------------------------- #
# Interface
# --------------------------------------------------------------------------- #
LANG_CHOICES = [f"{code} · {name}" for code, name in SUPPORTED_LANGUAGES.items()]

READ_ALOUD = (
    "Upload an audio file or a screen recording of the voice (MP3, WAV, M4A, MP4, MOV, WEBM…), ideally "
    "10–20 seconds of one person talking clearly, with no music. Silent parts are cut out automatically."
)

CSS = """
.gradio-container {max-width: 980px !important; margin: auto;}
#hero {text-align:center; padding: 28px 0 8px;}
#hero h1 {font-size: 2.4rem; margin: 0; letter-spacing:-0.02em;
  background: linear-gradient(90deg,#7c3aed,#db2777); -webkit-background-clip:text; color:transparent;}
#hero p {opacity:.75; margin:.4rem 0 0;}
.tip {font-size:.9rem; opacity:.8;}
footer {display:none !important;}
"""

THEME = gr.themes.Soft(primary_hue="violet", secondary_hue="pink", radius_size="lg",
                       font=[gr.themes.GoogleFont("Inter"), "system-ui", "sans-serif"])


def build_ui():
    voices = list_voices()
    default_voice = voices[0] if voices else None

    with gr.Blocks(title="Voice Cloner") as demo:
        gr.HTML(f"""<div id="hero"><h1>Voice Cloner</h1>
            <p>Private · free · runs on this machine ({DEVICE.upper()}) · 23 languages</p></div>""")

        with gr.Tabs():
            # ---------------- 1. Create a voice ----------------
            with gr.Tab("① Create a voice"):
                gr.Markdown(READ_ALOUD, elem_classes="tip")
                with gr.Row():
                    with gr.Column(scale=3):
                        sample_file = gr.File(file_types=MEDIA_TYPES, type="filepath",
                                              label="Audio file or screen recording (10–20 s of speech is ideal)")
                        sample = gr.Audio(type="filepath", interactive=False,
                                          label="Speech that will be cloned (listen before saving)")
                        sample_note = gr.Markdown()
                    with gr.Column(scale=2):
                        new_name = gr.Textbox(label="Name this voice", placeholder="e.g. Me - calm")
                        consent = gr.Checkbox(label="This is my voice, or I have the speaker's permission")
                        save_btn = gr.Button("Save voice", variant="primary")
                gr.Markdown("**Your saved voices**")
                with gr.Row():
                    manage_voice = gr.Dropdown(voices, value=default_voice, label="Voice", scale=3)
                    del_btn = gr.Button("Delete", variant="stop", scale=1)
                manage_preview = gr.Audio(label="Original sample", interactive=False,
                                          value=voice_path(default_voice))
                status = gr.Markdown()
                gr.Markdown(
                    "**For the best clone:** one speaker only · no music or echo · phone close to "
                    "the mouth · speak the way you want the clone to sound (calm, energetic…). "
                    "Save several takes as different voices and keep the best one.",
                    elem_classes="tip")

            # ---------------- 2. Text to speech ----------------
            with gr.Tab("② Text → voice"):
                with gr.Row():
                    with gr.Column(scale=3):
                        text = gr.Textbox(lines=8, label="What should the voice say?",
                                          placeholder="Type or paste any length of text…")
                        tts_btn = gr.Button("Generate speech", variant="primary", size="lg")
                        tts_out = gr.Audio(label="Result (download with the ⬇ icon)",
                                           type="filepath", interactive=False)
                    with gr.Column(scale=2):
                        tts_voice = gr.Dropdown(voices, value=default_voice, label="Voice")
                        language = gr.Dropdown(LANG_CHOICES, value="en · English", label="Language of the text")
                        with gr.Accordion("Fine-tune", open=False):
                            emotion = gr.Slider(0.25, 1.5, value=0.5, step=0.05, label="Expressiveness",
                                                info="0.5 natural · higher = more dramatic")
                            pace = gr.Slider(0.0, 1.0, value=0.5, step=0.05, label="Pace / accent control",
                                             info="Lower = slower, calmer. Use ~0 if the accent of your sample leaks into another language.")
                            variety = gr.Slider(0.05, 1.5, value=0.8, step=0.05, label="Variation",
                                                info="Lower = steadier, higher = livelier")
                            seed = gr.Number(value=0, precision=0, label="Seed (0 = random; fix it to repeat a take)")

            # ---------------- 3. Voice to voice ----------------
            with gr.Tab("③ Voice → voice"):
                gr.Markdown("Upload any speech recording or screen recording and hear it re-voiced as the chosen voice. "
                            "Keeps your timing and intonation; changes who it sounds like.", elem_classes="tip")
                with gr.Row():
                    with gr.Column():
                        src_file = gr.File(file_types=MEDIA_TYPES, type="filepath",
                                           label="Audio file or screen recording to convert")
                        src = gr.Audio(type="filepath", interactive=False, label="Its sound")
                        vc_voice = gr.Dropdown(voices, value=default_voice, label="Turn it into")
                        vc_btn = gr.Button("Convert", variant="primary", size="lg")
                    with gr.Column():
                        vc_out = gr.Audio(label="Result", type="filepath", interactive=False)

        gr.Markdown(
            "<div class='tip' style='text-align:center;margin-top:12px'>Every result is also saved in the "
            "<code>outputs</code> folder. Audio made here carries Resemble AI's inaudible watermark. "
            "Use it for your own voice, or with consent.</div>")

        dropdowns = [manage_voice, tts_voice, vc_voice]
        sample_file.change(prep_sample, sample_file, [sample, sample_note])
        src_file.change(prep_source, src_file, src)
        save_btn.click(save_voice, [sample, new_name, consent], dropdowns + [status, manage_preview])
        del_btn.click(delete_voice, [manage_voice], dropdowns + [status, manage_preview])
        manage_voice.change(preview_voice, manage_voice, manage_preview)
        tts_btn.click(synthesize, [text, tts_voice, language, emotion, pace, variety, seed], tts_out)
        vc_btn.click(convert, [src, vc_voice], vc_out)

    return demo


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--share", action="store_true", help="create a temporary public link (use on Colab)")
    ap.add_argument("--port", type=int, default=7860)
    ap.add_argument("--host", default="127.0.0.1")
    args = ap.parse_args()
    print(f"Running on {DEVICE}. Open http://{args.host}:{args.port}")
    build_ui().queue(default_concurrency_limit=1).launch(
        server_name=args.host, server_port=args.port, share=args.share,
        inbrowser=not args.share, theme=THEME, css=CSS)
