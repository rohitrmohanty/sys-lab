# The Lands Between Tome

A reference book and practice trainer for [lands-between-lab](https://github.com/rohitrmohanty/lands-between-lab). It is a static site with no build step, made for GitHub Pages.

## The tome

The contents page mirrors the lab: Part I (two hosts), Part II (all four), Part III (workloads: cronjobs, Flink jobs, services and BFFs), the side quests, and an appendix of decks by tool.

Part III is the code that runs on the lab. Go covers BFFs and cronjobs, Python covers behave and WireMock for testing, and Java covers Kafka, Flink jobs and Spring Boot services. These chapters are not from the lab repo, so they have no lab file link.

Each chapter is one lab branch. Every skill in it shows what the lab asks you to do and its proof, then lists **Know first** topics: the commands and facts you need before you attempt it, with notes. Open a topic to read its cards. Each deck page is the same material sorted by tool, with a filter, and shows which lab skills use each topic.

## Practice

Modeled on the Genki Lab kana trainer.

- **Today** plans each session: cards due for review, plus up to 10 new ones in lab order. New cards are shown first (answer visible), then come back a few cards later as questions. Fewer new cards come in while many are slipping.
- **Modes:** Tap (see the task, tap the command), Type (type it; whitespace and quote style are forgiven), Reverse (see the command, tap what it does), Mixed (Tap and Reverse), and Flashcards (grade yourself).
- **Scope:** pick any chapters, decks, a single skill or a single topic.
- **Wrong options** come from the same topic first, so you learn to tell look-alikes apart.
- **Strength:** a card is strong once its last four answers were right and quick (under 5 seconds, 10 when typing), and weak after a miss in its last two. A right but slow answer keeps the review gap. Answering a card before it is due does not move it.
- After a round you see the average time, what you missed, what you got right but slowly, and a **Drill these** button.
- **Subnet Lab** generates masks, CIDR, network and broadcast addresses, and binary, without end.

Progress is kept in the browser's localStorage. Export and import it from the Progress page.

## Run locally

    python3 -m http.server 8000

## Deploy to GitHub Pages

Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Add cards

Decks live in `data/*.js`. A card is `[tag, prompt, answer, note, [alternative answers]]`:

    ['vm', `Turn VM 9000 into a template`, `qm template 9000`, `Clean the VM first.`, []]

- `ci: true` on a deck makes typed answers case-insensitive. `code: true` ignores whitespace differences.
- Answers over 80 characters are skipped in Type mode.
- A card's progress is keyed to a hash of its prompt, so editing a prompt resets that card.

## Link cards to lab skills

`data/tome.js` lists the lab's chapters and skills (generated from the lab repo), plus the Part III workload chapters written by hand. Each skill's `prep` is a list of `"deck:tag"` topics. Add a topic to a skill and its cards show up under **Know first** and in that skill's practice set.

Run `node tools_validate.js` to check the card data.

## The three views

Every chapter page has the same three views as Lands Between Lab, and the choice is remembered:

- **Golden Order**: build it. Why it matters, what to do, proof, how to break it, and the cards to know first.
- **Frenzied Flame**: attack it. The attack surface, a safe thing to try and the fix.
- **Age of Stars**: catch it. The signal, the alert and your first move.

Lab skills take these from the lab's `data/*.json`. Part III skills are written in `data/tome.js` with the same fields.

The Frenzied Flame and Age of Stars views also have their own decks (`data/flame.js`, `data/stars.js`), one topic per skill. They are generated from the tome, and "Practise this skill" and Today include them after the build cards.

## The map

The home page opens on a generated map (`js/map.js`). Each Part is a land, each chapter a place on it, and the pin brightens as you learn its cards. To move a place, change its coordinates in `LAY`.

## Hand-written wrong options

A card can carry a sixth field: a list of deliberate near-misses, such as the wrong flag, the wrong port or a swapped field. Tap mode uses these first and fills any gap with the closest look-alikes from the same deck. Every deck except the two view decks has them. Never list a value that is also right.

The sixth field can also be an object:

- `{"only": [...]}` for a closed set, such as `checkpoint` or `savepoint`, or a high, low or none surface. Only those options are shown, and Reverse mode asks it as Tap.
- `{"not": [...]}` for answers that say nearly the same thing and must never be offered as wrong. The Frenzied Flame and Age of Stars decks get these generated, and they compare probes with probes and alerts with alerts.

    ["tools", "Send 4 pings to example.com", "ping -c 4 example.com", "", [], ["ping -n 4 example.com", "ping -4 example.com", "ping -c 1 example.com"]]
