#!/usr/bin/env python3
"""Prepare travel data before publishing (run automatically on GitHub).

Shrinks photos, removes their camera metadata and looks up missing map
coordinates. Requires ImageMagick.
"""
import json
import shutil
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path

SITE = Path(__file__).resolve().parent
TRAVEL_JSON = SITE / 'content' / 'travel.json'
MAX_SIZE = 1600
EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}


def prepare(photo):
    """Shrink a large photo and remove camera metadata such as GPS location."""
    info = subprocess.run(
        ['identify', '-format', '%w %h %[EXIF:*]', f'{photo}[0]'],
        capture_output=True, text=True, check=True,
    ).stdout
    width, height, *exif = info.split()
    if max(int(width), int(height)) <= MAX_SIZE and not exif:
        return

    backup = SITE / 'originals' / photo.relative_to(SITE)
    backup.parent.mkdir(parents=True, exist_ok=True)
    if not backup.exists():
        shutil.copy2(photo, backup)
    subprocess.run(
        ['convert', str(photo), '-auto-orient', '-resize', f'{MAX_SIZE}x{MAX_SIZE}>',
         '+profile', '!icc,*', '-quality', '82', str(photo)],
        check=True,
    )
    print(f'Optimised {photo.relative_to(SITE)}')


def find_coordinates(place):
    """Return (lat, lng) from OpenStreetMap, or None if the place is unknown."""
    url = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode(
        {'q': place, 'format': 'json', 'limit': 1})
    request = urllib.request.Request(url, headers={'User-Agent': 'aankhondekhi-website'})
    time.sleep(1)  # the service allows one request per second
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            results = json.load(response)
    except (OSError, ValueError) as error:
        print(f'Could not look up {place}: {error}')
        return None
    if not results:
        print(f'Place not found: {place}')
        return None
    return round(float(results[0]['lat']), 4), round(float(results[0]['lon']), 4)


def add_coordinates():
    trips = json.loads(TRAVEL_JSON.read_text(encoding='utf-8'))
    changed = False
    for trip in trips:
        if trip.get('lat') not in (None, '') and trip.get('lng') not in (None, ''):
            continue
        found = find_coordinates(f"{trip['city']}, {trip['country']}")
        if found:
            trip['lat'], trip['lng'] = found
            changed = True
            print(f"{trip['city']}: placed at {found}")
    if changed:
        TRAVEL_JSON.write_text(json.dumps(trips, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def main():
    for photo in sorted((SITE / 'assets' / 'travel').rglob('*')):
        if photo.suffix.lower() in EXTENSIONS:
            prepare(photo)
    add_coordinates()


if __name__ == '__main__':
    main()
