# Spy Puzzle Minigame

A mobile-first, dependency-free colour deduction game for a physical escape-room-style lockbox. It is a static site designed for GitHub Pages.

## Running locally

Run `npm test` to test the Mastermind scoring logic. To play locally, run `npm run serve` and open `http://localhost:8000`. Python 3 is only used as a convenient local web server; the deployed game needs no runtime or dependencies.

## Customising the mission

All mission-specific content is in [`config.js`](./config.js). Change the agent name, mission title, timer, available colours, solution, hints, authentication question, accepted answers, final lock code, and story copy there.

Colour IDs in `colourSequence` must match IDs in `availableColours`. Set `allowRepeatedColours` to `true` to permit repeated selections; duplicate scoring is fully supported. Keep `sequenceLength` and the solution length equal. The lock code is stored as an array of characters to avoid leaving it as one obvious plain-text string. This is light obfuscation only, not security.

## Resetting progress

Add `?reset=true` to the URL once, for example `http://localhost:8000/?reset=true`. The game clears its saved state and removes the query string. You can also run `localStorage.removeItem("spyMissionState.v1")` in the browser console.

## GitHub Pages

1. Push this repository to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the publishing branch and `/ (root)`, then save.
5. GitHub will provide a URL like `https://username.github.io/repository-name/`.

All site assets use relative paths, so repository subpath hosting works without configuration.

## QR code

After deployment, encode the full GitHub Pages URL in any reputable QR-code generator. Test the printed code with both iOS and Android before attaching it to the physical box.

## Project structure

- `index.html` — game screens and accessible markup
- `styles.css` — responsive visual system and animations
- `config.js` — editable mission content
- `game.js` — state, scoring, timer, sound, and game flow
- `game.test.js` — pure scoring tests
