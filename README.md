# Aankhon Dekhi

## Adding a trip

1. Open <https://app.pagescms.org>, sign in with GitHub and choose this repository.
2. Open **Travel**, add an item and fill in the form. Upload the card photo and any other photos.
3. Press **Save**. The site is published a few minutes later.

Leave latitude and longitude empty; they are looked up from the city and country. If you change the city of an existing trip, clear them so they are looked up again.

Photos are shrunk and their camera metadata removed after upload. The original upload stays in the repository's history, so **turn off location in your phone's sharing options before uploading**.

The form is defined in `.pages.yml`. Add new trip types there. Publishing is done by `.github/workflows/publish.yml`.

## One-time setup

1. Publish this folder as a public GitHub repository named `aankhondekhi` (in VS Code: Source Control → Publish to GitHub).
2. On GitHub: **Settings → Pages → Source → GitHub Actions**.
3. Under **Actions**, run **Publish website** (re-run it if it failed before step 2).
4. Sign in at <https://app.pagescms.org> and give it access to the repository.

## Other sections

Update the text in the matching JSON file under `content/`:

- Books: `content/books.json`
- Movies and television: `content/cinemaghar.json`
- Running: `content/running.json`
- Interesting Things: `content/interesting.json`

Edit or add an object, save the file, and publish the changes. The HTML and JavaScript files do not need to change for normal updates.

The About Me text is in `content/about.json`. The drawings on its section cards are in `assets/creatures/`.

## How trips are shown

Each travel card opens the trip's own page, built from its entry in `content/travel.json`, at an address such as `#travel/warsaw-2026-03-08` (city and start date, so changing either changes the address). A card without a photo remains available but shows a location placeholder.

Trips are sorted automatically by start date, latest first, so their order in `content/travel.json` does not matter.
