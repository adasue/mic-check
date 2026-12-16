# Mic Check

A responsive voice-acting opportunity directory with 26 curated entries, built with plain HTML, CSS and JavaScript.

## Included

- Minecraft, animation and fantasy auditions first
- Audio drama competitions and voice-work platforms
- Search and category filters
- Explicit UK eligibility and free-access filters
- Saved picks in browser localStorage
- Deadline display in UK, Istanbul, US Eastern, US Pacific or the visitor's timezone
- Automatic past-deadline labels
- Direct links to official application pages

Research snapshot is 16 December 2026. Availability is not live-synced. Organiser eligibility and terms apply. Age limits and payment amounts are intentionally omitted from the directory at the request of its creator.

## Preview

Open dist/index.html in a browser, or serve the dist directory with any static web server. No install or build step is needed. Google Fonts are optional; system fonts are provided as fallbacks.

## GitHub Pages

For a simple manual deployment, upload the files inside dist to the root of a GitHub repository. Then select Settings, Pages, Deploy from a branch, main, /(root), and Save. The published URL will appear in Pages settings. You can add that URL to your repository's About website field and pin the repository on your GitHub profile.

Alternatively keep this source layout and configure a GitHub Pages workflow to publish dist.

## Edit the listings

Edit dist/opportunities.js. Each entry contains its official URL, summary, requirements, region, access notes and deadline. Exact deadlines use ISO 8601 UTC. Date-only deadlines retain an explicit request to verify the organiser's cutoff.

Favourites are stored only on the visitor's device. This site has no accounts, application submission system, analytics or tracking.

## Character profiles

Eight project cards include 44 character profiles marked open in the sources on 16 December 2026. Select Meet the characters to search by name, character age, voice, accent or personality. Closed characters and unpaid background extras are excluded. Character ages do not indicate applicant eligibility. Future-casting roles are labelled separately.

Update dist/characters.js to refresh role status and content. Only roles with status open render. Competitions and platforms do not receive fictional character lists. Availability is a dated snapshot, not a live integration with casting providers.

## Appearance

Dark theme with the supplied hero photo. Keep hero-photo.jpg alongside index.html when uploading to GitHub Pages.
