# Maintaining the Player Guide

This repo is the **player-facing website** for *The Shadow Exchange*: **https://delonsampaio.github.io/The-Shadow-Exchange-Players/**

It is built with **MkDocs Material** and republished automatically by GitHub Actions on every push to `main` (about a minute).

## How to update it

1. **Edit or add Markdown** in `docs/`.
2. **Links:** use normal Markdown links — `[Text](Page-Name.md)` — **not** `[[wiki links]]`.
3. **New page?** Add it to `nav:` in `mkdocs.yml` (recaps go under *The Campaign*).
4. **Images:** put them in `docs/assets/` (resize to ~1400 px wide, JPEG). In **Markdown** use `![Alt](assets/name.jpg){ .figure }` (paths are relative to `docs/`; `../assets/` fails the strict build). In **raw HTML** (`<img>`, `<audio>`, the `.track` rows) use `src="../assets/name.jpg"`, because each page is built into its own folder.
5. **Preview locally (optional):**
   ```
   pip install "mkdocs>=1.6,<2" mkdocs-material
   mkdocs serve        # live preview at http://localhost:8000
   mkdocs build --strict   # fails on broken links — run this before pushing
   ```
6. **Commit and push** to `main`. The site updates itself. Check the *Actions* tab if it doesn't.

## After every session
The full steps (and the spoiler check) live in the private campaign repo's `00-Canon/Wiki-Update-Protocol.md`. In short:
- Add `docs/Session-NN-Recap.md` with its banner image, add it to `nav:` (newest first, title in double quotes), and link it from `docs/Session-Recaps/index.md` (links there start with `../`).
- Add Anchor decisions (newest first, with a picture card) to `docs/The-Anchor-Ledger.md` and newly met people to `docs/Known-Contacts.md`.
- Add the session's tracks to `docs/Soundtrack.md` (with the campaign repo's `docs/tools/wiki_soundtrack.py`) and replace `docs/assets/map-city.jpg` if a newer map was shown.
- If a newer map was shown, also update "Last updated after Session N" in `docs/Maps.md`.
- Update `docs/The-Vault.md` (Coin, kept Biologicals and Relics) and add each creature the crew faced to `docs/The-Hunters-Journal.md` (only what the crew learned).
- Add the session's Zoltar card to `docs/Around-the-Shop.md` (newest first), plus any new shop resident (a cohort, a creature) with its portrait.
- Add a faction to `docs/The-Factions.md` when the crew first runs into it (only what the crew knows).
- Update `docs/The-Crew.md` and `docs/Our-Lair.md` only if the crew or the lair changed (Our Lair is the building only).
- Refresh Home (`docs/index.md`): the Latest recap button **and** card both point at the newest recap; rewrite *Where we left off* and *What we're wondering* (below).

## The Home page (refresh after every session)
Since Session 0, Home is campaign-first: the hero buttons (**Latest recap**, **The Crew**, **Quick Start**), three **"The story so far"** cards, the pitch quote, and "Where to go next". The onboarding pages are retired; Quick Start and *Build a New Character* live under **The Rules**; the official sheet links are on Build a New Character (and each PC's playbook on The Crew), the official-rules links at the end of Rules and Mechanics. After every session, point the Latest recap button and card at the newest recap and refresh the other two cards:

```markdown
<div class="grid cards" markdown>

- :material-book-open-page-variant:{ .lg } **Latest recap**

    One-sentence hook for the newest session.

    [Read Session N →](Session-NN-Recap.md)

- :material-map-marker-path:{ .lg } **Where we left off**

    Two or three sentences, from the crew's point of view, about what they carry into the next session.

- :material-help-circle:{ .lg } **What we're wondering**

    - An open question the *players* have (no answers)
    - Another one

</div>
```

- Optional: a small "Crew status" table (Coin, Heat, Rep, and only clocks the players have seen).
- These cards get the **same spoiler check** as the recap — publish only what the crew has learned.
- **The Crew** (`docs/The-Crew.md`): one section per PC (`## Name { #first-name }`) with that PC's Friend and Rival under it, jump links at the top, then the firm.

## IMPORTANT — spoilers
This site is **public** and is read by the players. **Publish only what the players' characters have actually seen or learned.** Before publishing any campaign content, run the **spoiler check in the GM's private notes** (`Wiki-Update-Protocol.md` in the private campaign repo). If you are unsure whether something is a secret, **leave it out** and ask the GM.

## Look and feel
Dark "rain-slick night" theme (light mode = old paper), amber accent, Oswald headings, Lora for quotes. Styles live in `docs/stylesheets/extra.css`; two small scripts in `docs/javascripts/` make the top-bar title go Home and show each page's sections in the menu: the name opens a page, the arrow (PC) or ≡ button (phone) shows its sections without leaving the current page (`hooks/sections.py` writes every page's sections to `assets/sections.json`; it runs on every build, CI included, with nothing to install); the Home page hero and cards are plain HTML/Markdown in `docs/index.md`.

## Credit
*Blades in the Dark* is by John Harper (One Seven Design), used under CC BY 3.0 — the credit is in the site footer (`copyright:` in `mkdocs.yml`). Keep it.
