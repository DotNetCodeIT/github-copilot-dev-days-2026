#!/usr/bin/env python3
"""
Generates optimized thumbnails for photos and PDF slide previews.
Requires: Pillow (for images), pdf2image + poppler-utils (for PDFs).
Run by GitHub Actions before manifest generation.
"""

import os
import sys
import subprocess

PHOTO_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif'}
PHOTO_THUMB_SIZE = 600   # max width/height for grid thumbnails
SLIDE_THUMB_SIZE = 800   # max width for slide preview thumbnails
JPEG_QUALITY = 82


def ensure_dir(path):
    os.makedirs(path, exist_ok=True)


def generate_image_thumbnail(src, dst, max_size):
    """Resize an image using Pillow."""
    try:
        from PIL import Image
        with Image.open(src) as img:
            img.thumbnail((max_size, max_size), Image.LANCZOS)
            # Convert RGBA/P to RGB for JPEG output
            if img.mode in ('RGBA', 'P', 'LA'):
                img = img.convert('RGB')
            img.save(dst, 'JPEG', quality=JPEG_QUALITY, optimize=True)
            return True
    except Exception as e:
        print(f"  [WARN] Failed to thumbnail {src}: {e}", file=sys.stderr)
        return False


def generate_pdf_thumbnail(src, dst):
    """Render first page of a PDF to an image using ImageMagick (available on GH runners)."""
    try:
        # Try ImageMagick convert (first page only: [0])
        subprocess.run(
            [
                'convert',
                '-density', '150',
                f'{src}[0]',
                '-resize', f'{SLIDE_THUMB_SIZE}x{SLIDE_THUMB_SIZE}>',
                '-quality', str(JPEG_QUALITY),
                '-background', 'white',
                '-flatten',
                dst,
            ],
            check=True,
            capture_output=True,
            text=True,
        )
        return True
    except (subprocess.CalledProcessError, FileNotFoundError) as e:
        print(f"  [WARN] ImageMagick failed for {src}: {e}", file=sys.stderr)
    return False


def generate_pptx_thumbnail(src, dst):
    """Try to extract embedded thumbnail from PPTX (it's a ZIP with thumbnail/thumbnail.jpeg)."""
    try:
        import zipfile
        with zipfile.ZipFile(src, 'r') as z:
            for name in z.namelist():
                if 'thumbnail' in name.lower() and name.lower().endswith(('.jpeg', '.jpg', '.png')):
                    data = z.read(name)
                    with open(dst, 'wb') as f:
                        f.write(data)
                    return True
    except Exception as e:
        print(f"  [WARN] PPTX thumbnail extraction failed for {src}: {e}", file=sys.stderr)
    return False


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    photos_dir = 'photos'
    photos_thumb_dir = os.path.join(photos_dir, 'thumbnails')
    slides_dir = 'slides'
    slides_thumb_dir = os.path.join(slides_dir, 'thumbnails')

    photo_count = 0
    slide_count = 0

    # --- Photo thumbnails ---
    if os.path.isdir(photos_dir):
        ensure_dir(photos_thumb_dir)
        for name in sorted(os.listdir(photos_dir)):
            ext = os.path.splitext(name)[1].lower()
            if ext not in PHOTO_EXTENSIONS:
                continue
            src = os.path.join(photos_dir, name)
            if not os.path.isfile(src):
                continue
            dst_name = os.path.splitext(name)[0] + '.jpg'
            dst = os.path.join(photos_thumb_dir, dst_name)
            if generate_image_thumbnail(src, dst, PHOTO_THUMB_SIZE):
                photo_count += 1
                print(f"  [OK] Photo thumb: {dst}")

    # --- Slide thumbnails ---
    if os.path.isdir(slides_dir):
        ensure_dir(slides_thumb_dir)
        for name in sorted(os.listdir(slides_dir)):
            src = os.path.join(slides_dir, name)
            if not os.path.isfile(src):
                continue
            ext = os.path.splitext(name)[1].lower()
            dst_name = os.path.splitext(name)[0] + '.jpg'
            dst = os.path.join(slides_thumb_dir, dst_name)

            # Skip if user already provided a thumbnail
            if os.path.isfile(dst):
                print(f"  [SKIP] Existing thumb: {dst}")
                continue

            ok = False
            if ext == '.pdf':
                ok = generate_pdf_thumbnail(src, dst)
            elif ext == '.pptx':
                ok = generate_pptx_thumbnail(src, dst)
            elif ext in PHOTO_EXTENSIONS:
                ok = generate_image_thumbnail(src, dst, SLIDE_THUMB_SIZE)

            if ok:
                slide_count += 1
                print(f"  [OK] Slide thumb: {dst}")

    print(f"\nThumbnails generated: {photo_count} photos, {slide_count} slides")


if __name__ == '__main__':
    main()
