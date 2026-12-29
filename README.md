# Kenari Excel Lab

A free Excel course that works like a day at the office. You're the new analyst at Rasa Kenari, a food company, and people keep asking you for things in the work chat.

Try it here: https://jeremysubiakto.github.io/kenari-excel-lab/

You answer on a practice sheet, then the chat checks your formula again on a second sheet with different numbers. Typing the answer in by hand won't get you past that.

The chats and lessons are in Indonesian, the way people in Jakarta really type at work. If you'd rather read English, pick it on the first screen. The buttons and the practice problems are in English either way.

It goes from SUM up to PivotTables, Power Query, loans and macros, in 103 requests over 11 chapters. Most chapters end with one done in real Excel, so you download the file, do the work and upload it back. After the first week the rest of the office starts asking too: 12 smaller requests you can do in any order, like splitting a lunch bill or finding meeting rooms that clash. There are also 500 separate practice problems, sorted by difficulty. And the office groups keep chatting while you work, mostly about lunch.

It works on a phone or a laptop. There's no account, and your progress stays in your browser.

Rasa Kenari, Bank Kenari and everyone in the chat are made up. Their faces are made in Blender from CC0 base meshes.

## Run it

You need Node 22 or newer.

```sh
node scripts/dev/serve.mjs
```

Then open http://localhost:8766/

## Tests

```sh
node --no-warnings scripts/verify.mjs
node --no-warnings scripts/dev/kicau-e2e.mjs   # plays the course in headless Chrome, KENARI_PART=phone runs one part, KENARI_LANG=en the English version
```

The requests are in `assets/js/kicau/missions.js`, their Indonesian version in `talk-id.js` and `sari-id.js` next to it. Formulas run on [Formualizer](https://www.npmjs.com/package/formualizer), and `docs/ENGINE.md` lists where it differs from real Excel.

Something wrong? [Open an issue](https://github.com/JeremySubiakto/kenari-excel-lab/issues/new?template=problem.md).

## License

The code is MIT. The lessons are CC BY-NC 4.0, see `LICENSE-LESSONS.md`.

Kenari Excel Lab is an independent project. It is not affiliated with Microsoft. Excel is a trademark of the Microsoft group of companies.

Made by [Jeremy Subiakto](https://jeremysubiakto.github.io/links/)
