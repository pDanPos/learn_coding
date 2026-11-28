"""Erzeugt die Sprachdateien des Spiels mit der freien Sprachsynthese Piper.

Aufruf (im Build auf GitHub):
    python scripts/gen_audio.py phrases.json public/audio

Legt für jede Stimme einen Ordner mit <id>.mp3 an und schreibt index.json.
Die Stimmenmodelle werden von Piper selbst heruntergeladen.
"""

import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig
from piper.download_voices import download_voice

VOICES = {
    "female": "de_DE-kerstin-low",
    "male": "de_DE-thorsten-high",
}


def main() -> None:
    phrases = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(sys.argv[2])
    models = Path(tempfile.mkdtemp())
    # etwas langsamer sprechen als normal, für Kinderohren
    config = SynthesisConfig(length_scale=1.12)

    for gender, name in VOICES.items():
        download_voice(name, models)
        voice = PiperVoice.load(models / f"{name}.onnx")
        folder = out / gender
        folder.mkdir(parents=True, exist_ok=True)
        for p in phrases:
            wav_path = models / "tmp.wav"
            with wave.open(str(wav_path), "wb") as wav:
                voice.synthesize_wav(p["text"], wav, syn_config=config)
            subprocess.run(
                ["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav_path), "-ac", "1", "-b:a", "64k", str(folder / f"{p['id']}.mp3")],
                check=True,
            )
        print(f"{gender}: {len(phrases)} Sätze mit {name}")

    (out / "index.json").write_text(
        json.dumps({"voices": VOICES, "ids": [p["id"] for p in phrases]}), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
