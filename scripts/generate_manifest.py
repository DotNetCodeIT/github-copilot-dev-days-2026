#!/usr/bin/env python3
"""
Scans photos/ and slides/ directories and generates manifest.json.
Detects auto-generated thumbnails from generate_thumbnails.py.
Run by GitHub Actions after thumbnail generation.
"""

import json
import os
import re

PHOTO_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif'}
SLIDE_EXTENSIONS = {'.pdf', '.pptx', '.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'}

def get_files(directory, extensions):
    """List files in directory matching given extensions, sorted by name."""
    if not os.path.isdir(directory):
        return []
    files = []
    for name in sorted(os.listdir(directory)):
        ext = os.path.splitext(name)[1].lower()
        if ext in extensions:
            files.append(name)
    return files

def make_caption(filename):
    """Convert a filename into a human-readable caption."""
    name = os.path.splitext(filename)[0]
    name = re.sub(r'[-_]+', ' ', name)
    # Remove leading numbers used for sorting (e.g., "01 - Photo")
    name = re.sub(r'^\d+\s*[-.]?\s*', '', name)
    return name.strip().title() if name.strip() else None

def find_thumbnail(base_name, thumb_dir):
    """Find a thumbnail file for the given base name."""
    for ext in ['.jpg', '.png', '.webp']:
        thumb_path = os.path.join(thumb_dir, base_name + ext)
        if os.path.isfile(thumb_path):
            return thumb_path.replace('\\', '/')
    return None

def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.chdir(root)

    # Scan photos
    photo_files = get_files('photos', PHOTO_EXTENSIONS)
    photos = []
    for f in photo_files:
        entry = {'src': f'photos/{f}'}
        caption = make_caption(f)
        if caption:
            entry['caption'] = caption
        # Check for auto-generated thumbnail
        base_name = os.path.splitext(f)[0]
        thumb = find_thumbnail(base_name, 'photos/thumbnails')
        if thumb:
            entry['thumbnail'] = thumb
        photos.append(entry)

    # Scan slides
    slide_files = get_files('slides', SLIDE_EXTENSIONS)
    slides = []
    for f in slide_files:
        entry = {
            'src': f'slides/{f}',
            'title': make_caption(f) or f
        }
        base_name = os.path.splitext(f)[0]
        thumb = find_thumbnail(base_name, 'slides/thumbnails')
        if thumb:
            entry['thumbnail'] = thumb
        slides.append(entry)

    manifest = {
        'photos': photos,
        'slides': slides
    }

    with open('manifest.json', 'w', encoding='utf-8') as fp:
        json.dump(manifest, fp, ensure_ascii=False, indent=2)

    print(f"manifest.json generated: {len(photos)} photos, {len(slides)} slides")

if __name__ == '__main__':
    main()
