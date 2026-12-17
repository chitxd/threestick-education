#!/usr/bin/env python3
"""
Batch Asset Generator for all 66 Minecraft Biomes (66 Square Logos + 66 Widescreen Backgrounds = 132 PNGs).
Uses the official Google GenAI SDK (`google-genai`) and locks style consistency using
`public/assets/biomes/logos/cherry_grove.png` and `public/assets/biomes/backgrounds/cherry_grove.png` as visual references.

Setup:
    pip install google-genai pillow
    # Windows PowerShell:
    $env:GEMINI_API_KEY="YOUR_API_KEY"
    # macOS / Linux:
    export GEMINI_API_KEY="YOUR_API_KEY"

Usage examples:
    python generate_66_biomes.py                             # Generate all missing images (resume-safe)
    python generate_66_biomes.py --region Offshore           # Only generate Offshore (10 biomes)
    python generate_66_biomes.py --dimension "The Nether"    # Only generate The Nether (5 biomes)
    python generate_66_biomes.py --biome deep_dark           # Only generate Deep Dark
    python generate_66_biomes.py --only logo                 # Only generate logos
    python generate_66_biomes.py --mode imagen               # Use Imagen model instead of Gemini image ref
"""

import argparse
import io
import json
import os
import sys
import time
from pathlib import Path
from PIL import Image

try:
    from google import genai
    from google.genai import types
except ImportError:
    print("Missing dependency. Install with: pip install google-genai pillow")
    sys.exit(1)

BASE_DIR = Path(__file__).resolve().parent
MANIFEST_PATH = BASE_DIR / "biomes_manifest.json"
LOGO_DIR = BASE_DIR / "public" / "assets" / "biomes" / "logos"
BG_DIR = BASE_DIR / "public" / "assets" / "biomes" / "backgrounds"

STYLE_REF_LOGO = LOGO_DIR / "cherry_grove.png"
STYLE_REF_BG = BG_DIR / "cherry_grove.png"


def save_optimized_image(raw_bytes: bytes, dest: Path, max_size: tuple[int, int]):
    img = Image.open(io.BytesIO(raw_bytes))
    img.thumbnail(max_size, Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, format="PNG", optimize=True)


def generate_with_gemini_ref(client, model: str, prompt: str, ref_path: Path, aspect_ratio: str) -> bytes:
    contents = []
    if ref_path.exists():
        ref_img = Image.open(ref_path)
        contents.append(ref_img)
        contents.append(
            "Match the EXACT hand-drawn cartoon Minecraft illustration style, thick clean outlines, "
            "vibrant cel-shaded coloring, and polished game-art finish of the reference image above. "
            "Do NOT copy cherry blossoms unless the target biome uses them. Now create:\n\n" + prompt
        )
    else:
        contents.append(prompt)

    response = client.models.generate_content(
        model=model,
        contents=contents,
        config=types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio=aspect_ratio),
        ),
    )

    for part in response.candidates[0].content.parts:
        if part.inline_data is not None and part.inline_data.data:
            return part.inline_data.data
    raise RuntimeError("No image bytes returned by Gemini model.")


def generate_with_imagen(client, model: str, prompt: str, aspect_ratio: str) -> bytes:
    result = client.models.generate_images(
        model=model,
        prompt=prompt,
        config=types.GenerateImagesConfig(
            number_of_images=1,
            aspect_ratio=aspect_ratio,
            output_mime_type="image/png",
        ),
    )
    return result.generated_images[0].image.image_bytes


def run_with_retry(fn, retries=3, base_delay=4.0):
    for attempt in range(1, retries + 1):
        try:
            return fn()
        except Exception as exc:
            if attempt == retries:
                raise
            wait = base_delay * attempt
            print(f"    [Retry {attempt}/{retries}] {exc} -> waiting {wait:.1f}s...")
            time.sleep(wait)


def load_dotenv_key():
    for fname in (".env.local", ".env"):
        env_path = BASE_DIR / fname
        if env_path.is_file():
            for line in env_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "GEMINI_API_KEY":
                    return v.strip().strip('"').strip("'")
    return None


def main():
    parser = argparse.ArgumentParser(description="Generate logos & backgrounds for 66 Minecraft biomes.")
    parser.add_argument("--mode", choices=["gemini", "imagen"], default="gemini",
                        help="gemini = style-reference generation (best consistency); imagen = pure text-to-image")
    parser.add_argument("--model", default=None,
                        help="Override model name (default: gemini-2.5-flash-image or imagen-3.0-generate-002)")
    parser.add_argument("--dimension", default=None, help="Filter by dimension (e.g. Overworld, 'The Nether', 'The End')")
    parser.add_argument("--region", default=None, help="Filter by region (e.g. Offshore, Highland, Woodland, Cave)")
    parser.add_argument("--biome", default=None, help="Filter by single biome id (e.g. deep_dark)")
    parser.add_argument("--only", choices=["all", "logo", "background"], default="all")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing PNG files")
    parser.add_argument("--delay", type=float, default=2.0, help="Seconds to wait between API calls")
    parser.add_argument("--limit", type=int, default=0, help="Stop after generating N images (0 = no limit)")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY") or load_dotenv_key()
    if not api_key:
        print("Error: Please set the GEMINI_API_KEY environment variable or place it in .env / .env.local.")
        sys.exit(1)

    model = args.model or ("gemini-2.5-flash-image" if args.mode == "gemini" else "imagen-3.0-generate-002")
    client = genai.Client(api_key=api_key)

    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        biomes = json.load(f)

    # Apply filters
    if args.dimension:
        biomes = [b for b in biomes if b["dimension"].lower() == args.dimension.lower()]
    if args.region:
        biomes = [b for b in biomes if b["region"].lower() == args.region.lower()]
    if args.biome:
        biomes = [b for b in biomes if b["id"].lower() == args.biome.lower()]

    if not biomes:
        print("No biomes matched your filter.")
        sys.exit(0)

    print(f"Loaded {len(biomes)} biome(s) | Mode: {args.mode} | Model: {model}")
    generated_count = 0

    for b in biomes:
        slug = b["id"]
        name = b["name"]
        tasks = []
        if args.only in ("all", "logo"):
            tasks.append(("logo", LOGO_DIR / f"{slug}.png", b["logoPrompt"], STYLE_REF_LOGO, "1:1", (1024, 1024)))
        if args.only in ("all", "background"):
            tasks.append(("background", BG_DIR / f"{slug}.png", b["backgroundPrompt"], STYLE_REF_BG, "16:9", (1600, 900)))

        for kind, dest, prompt, ref_path, ratio, max_size in tasks:
            if args.limit and generated_count >= args.limit:
                print(f"Reached --limit {args.limit}. Stopping cleanly.")
                return

            if dest.exists() and not args.overwrite:
                print(f"[SKIP] [{b['index']:02d}/66] {name} ({kind}) already exists -> {dest.name}")
                continue

            print(f"[GEN ] [{b['index']:02d}/66] {name} ({kind}, {ratio})...")
            try:
                if args.mode == "gemini":
                    raw = run_with_retry(lambda: generate_with_gemini_ref(client, model, prompt, ref_path, ratio))
                else:
                    raw = run_with_retry(lambda: generate_with_imagen(client, model, prompt, ratio))
                save_optimized_image(raw, dest, max_size)
                generated_count += 1
                print(f"  -> Saved {dest.relative_to(BASE_DIR)}")
                time.sleep(args.delay)
            except Exception as exc:
                print(f"  [ERROR] Failed {name} ({kind}): {exc}")

    print(f"Done! Newly generated images: {generated_count}")


if __name__ == "__main__":
    main()
