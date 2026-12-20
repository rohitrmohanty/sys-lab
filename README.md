# SysLab

A free, static, no-build spaced-repetition trainer for the terminal, the network and the cluster. Decks: Linux, Shell, Networking, Go, Python, Kubernetes, Docker, Git, plus a generated Subnet Lab.

Laid out like the other labs: a train-line **Map** (one line per deck, one station per topic, with prerequisites between stations), a **Today** plan that mixes reviews that are due with new cards from open stations, and a drill mode for each deck. A station is passed once 80% of its cards are strong (answered right three reviews running).

Modes: flashcards, multiple choice, type-the-command, and a searchable cheat sheet. Progress (Leitner boxes, streak) lives in the browser's localStorage and can be exported or imported.

## Run locally

    python3 -m http.server 8000   # then open http://localhost:8000

## Deploy to GitHub Pages

1. Create a repo and push these files to `main`.
2. Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`.
3. Your site appears at `https://<user>.github.io/<repo>/`.

## Edit the map

`data/path.js` lists each line's stations. A station needs the one before it, plus anything in `needs` (`"deck:tag"`). Every card tag in a deck should be a station; the check below warns if not.

## Add cards or a deck

Each deck is one file in `data/`. A card is `[tag, prompt, answer, note, [alternative answers]]`.

    ['files', `Make a/b/c in one go`, `mkdir -p a/b/c`, `-p creates parents.`, [`mkdir --parents a/b/c`]]

- New deck: copy a file in `data/`, change `id`, `title`, `icon`, `blurb`, and add a `<script>` tag in `index.html`.
- `ci: true` on a deck makes typed answers case-insensitive (good for terms). `code: true` ignores whitespace differences (good for Go and Python).
- Answers over 80 characters are skipped in Type mode.
- Run `node tools_validate.js` to check the data.
- Changing a card's prompt resets that card's progress (the id is a hash of the prompt).
