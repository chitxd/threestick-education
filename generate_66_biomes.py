#!/usr/bin/env python3
"""
Batch Asset Generator for all 66 Minecraft Biomes (66 Square Logos + 66 Widescreen Backgrounds = 132 PNGs).
Supports both the official Google GenAI SDK (`google-genai` + `pillow`) and a pure-stdlib REST fallback
(`urllib.request` + `json` + `base64`) so it works even without pip.
"""

import argparse
import base64
import io
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

try:
    from PIL import Image
    HAS_PIL = True
except ImportError:
    Image = None
    HAS_PIL = False

try:
    from google import genai
    from google.genai import types
    HAS_GENAI = True
except ImportError:
    genai = None
    types = None
    HAS_GENAI = False

BASE_DIR = Path(__file__).resolve().parent
MANIFEST_PATH = BASE_DIR / "biomes_manifest.json"
LOGO_DIR = BASE_DIR / "public" / "assets" / "biomes" / "logos"
BG_DIR = BASE_DIR / "public" / "assets" / "biomes" / "backgrounds"

STYLE_REF_LOGO = LOGO_DIR / "cherry_grove.png"
STYLE_REF_BG = BG_DIR / "cherry_grove.png"


def load_dotenv_key():
    candidates = [
        BASE_DIR / ".env.local",
        BASE_DIR / ".env",
        BASE_DIR / "minecraft_66_biomes_assets_kit" / "apikey.ev",
        BASE_DIR / "minecraft_66_biomes_assets_kit" / ".env",
    ]
    for env_path in candidates:
        if not env_path.is_file():
            continue
        for raw_line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                k, v = line.split("=", 1)
                if k.strip() in ("GEMINI_API_KEY", "GOOGLE_API_KEY", "API_KEY"):
                    val = v.strip().strip('"').strip("'")
                    if val:
                        return val
            elif line.startswith("AIza"):
                return line
    return None


def save_optimized_image(raw_bytes: bytes, dest: Path, max_size: tuple[int, int]):
    if not raw_bytes or len(raw_bytes) < 512:
        raise RuntimeError("Returned image data is empty or too small.")
    dest.parent.mkdir(parents=True, exist_ok=True)
    if HAS_PIL:
        img = Image.open(io.BytesIO(raw_bytes))
        img.thumbnail(max_size, Image.Resampling.LANCZOS)
        img.save(dest, format="PNG", optimize=True)
    else:
        dest.write_bytes(raw_bytes)


def generate_with_sdk(client, model: str, prompt: str, ref_path: Path, aspect_ratio: str) -> bytes:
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
    raise RuntimeError("No image bytes returned by Gemini SDK.")


def get_ssl_context():
    for ca in (
        os.environ.get("SSL_CERT_FILE"),
        r"C:\msys64\usr\ssl\certs\ca-bundle.crt",
        r"C:\Program Files\Git\usr\ssl\certs\ca-bundle.crt",
    ):
        if ca and Path(ca).is_file():
            return ssl.create_default_context(cafile=ca)
    return ssl.create_default_context()


def generate_with_rest(api_key: str, model: str, prompt: str, ref_path: Path, aspect_ratio: str) -> bytes:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    parts = []
    if ref_path.is_file():
        b64_ref = base64.b64encode(ref_path.read_bytes()).decode("ascii")
        parts.append({"inlineData": {"mimeType": "image/png", "data": b64_ref}})
        parts.append({
            "text": (
                "Match the EXACT hand-drawn cartoon Minecraft illustration style, thick clean outlines, "
                "vibrant cel-shaded coloring, and polished game-art finish of the reference image above. "
                "Do NOT copy cherry blossoms unless the target biome uses them. Now create:\n\n" + prompt
            )
        })
    else:
        parts.append({"text": prompt})

    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": aspect_ratio},
        },
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=120, context=get_ssl_context()) as resp:
            body = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        err_body = err.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"HTTP {err.code}: {err_body}") from err

    for cand in body.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"])
    raise RuntimeError(f"No image bytes in REST response: {str(body)[:300]}")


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
            msg = str(exc)
            if "HTTP 400" in msg or "HTTP 401" in msg or "HTTP 403" in msg or "API_KEY_INVALID" in msg:
                raise
            if attempt == retries:
                raise
            wait = base_delay * attempt
            print(f"    [Retry {attempt}/{retries}] {msg[:180]} -> waiting {wait:.1f}s...")
            time.sleep(wait)


def main():
    parser = argparse.ArgumentParser(description="Generate logos & backgrounds for 66 Minecraft biomes.")
    parser.add_argument("--mode", choices=["gemini", "imagen"], default="gemini")
    parser.add_argument("--model", default=None)
    parser.add_argument("--dimension", default=None)
    parser.add_argument("--region", default=None)
    parser.add_argument("--biome", default=None)
    parser.add_argument("--only", choices=["all", "logo", "background"], default="all")
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--delay", type=float, default=2.0)
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY") or load_dotenv_key()
    if not api_key:
        print("Error: Please set GEMINI_API_KEY in environment, .env, or apikey.ev.")
        sys.exit(1)

    use_sdk = HAS_GENAI and HAS_PIL
    model = args.model or ("gemini-2.5-flash-image" if args.mode == "gemini" else "imagen-3.0-generate-002")
    client = genai.Client(api_key=api_key) if use_sdk else None
    backend = "SDK" if use_sdk else "REST-stdlib"

    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        biomes = json.load(f)

    if args.dimension:
        biomes = [b for b in biomes if b["dimension"].lower() == args.dimension.lower()]
    if args.region:
        biomes = [b for b in biomes if b["region"].lower() == args.region.lower()]
    if args.biome:
        biomes = [b for b in biomes if b["id"].lower() == args.biome.lower()]

    if not biomes:
        print("No biomes matched your filter.")
        sys.exit(0)

    print(f"Loaded {len(biomes)} biome(s) | Backend: {backend} | Mode: {args.mode} | Model: {model}")
    generated_count = 0
    consecutive_429 = 0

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
                def call_model():
                    nonlocal model
                    try:
                        if args.mode == "imagen" and use_sdk:
                            return generate_with_imagen(client, model, prompt, ratio)
                        if use_sdk:
                            return generate_with_sdk(client, model, prompt, ref_path, ratio)
                        return generate_with_rest(api_key, model, prompt, ref_path, ratio)
                    except Exception as e:
                        if "HTTP 404" in str(e) and model == "gemini-2.5-flash-image":
                            print("    [Fallback] Switching model to gemini-3.1-flash-image...")
                            model = "gemini-3.1-flash-image"
                            if use_sdk:
                                return generate_with_sdk(client, model, prompt, ref_path, ratio)
                            return generate_with_rest(api_key, model, prompt, ref_path, ratio)
                        raise

                raw = run_with_retry(call_model)
                save_optimized_image(raw, dest, max_size)
                generated_count += 1
                consecutive_429 = 0
                print(f"  -> Saved {dest.relative_to(BASE_DIR)} ({dest.stat().st_size} bytes)")
                time.sleep(args.delay)
            except Exception as exc:
                msg = str(exc)
                print(f"  [ERROR] Failed {name} ({kind}): {msg[:300]}")
                if "429" in msg or "RESOURCE_EXHAUSTED" in msg or "quota" in msg.lower():
                    consecutive_429 += 1
                    if consecutive_429 >= 3:
                        print(f"Quota/rate limit hit 3 times in a row. Stopping cleanly. Generated: {generated_count}")
                        return
                else:
                    consecutive_429 = 0

    print(f"Done! Newly generated images: {generated_count}")


if __name__ == "__main__":
    main()
