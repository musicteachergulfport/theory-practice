# Grade 6 theory practice

Practice tests for written theory, ear training and music history, on screen or on paper. It is one web page with no logins and no server. Every form number (1 to 9999) is a different test, and the same number always makes the same test.

This is independent practice material. It is not an official exam and is not affiliated with any teachers association.

## Working on it

- `src/` holds the app. `index.html` is built from it, so don't edit that file directly.
- Build: `node tools/build.mjs`
- Check every question and answer: `node tools/check.mjs 9999`
- Try it in a browser: `node tools/browse.mjs <folder for screenshots>` and `node tools/draw.mjs <folder>` (need Playwright)
- `tools/assets.py` rebuilds the sound, symbol and font files from their originals.

Student names, scores and the teacher's phone number stay on each person's device. Never add them, or scans of real exams, to this repository.

## Credits

- Piano: Salamander Grand Piano by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Notes were trimmed and compressed.
- Piano listening (`src/piano/ear.js`, `ear.json`): trained on the MAESTRO dataset, Hawthorne et al. 2019, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). For non-commercial use only.
- Music symbols: Bravura by Steinberg, SIL Open Font License 1.1.
- Type: Besley and Atkinson Hyperlegible Next, SIL Open Font License 1.1.
