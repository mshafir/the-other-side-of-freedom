<img src="assets/icon.svg" width="60" height="60" alt="">

# The Other Side of Freedom

[**Play Low Water**](https://mshafir.github.io/the-other-side-of-freedom/) · [Download the offline game](https://github.com/mshafir/the-other-side-of-freedom/releases/latest/download/Low-Water.zip) · [Watch two minutes with sound](https://github.com/mshafir/the-other-side-of-freedom/releases/download/v1.0.0/On-foot.mp4) · [Captions](review/Movement-views/On-foot.srt)

[![Brunswick from the Raritan, seen from the player’s boat](low-water/stills/wharf.webp)](https://mshafir.github.io/the-other-side-of-freedom/)

Eight days out of New York, Boston King has run out of food. Another boat is coming alongside. The men aboard will give him something to eat. They will also take him prisoner.

**Low Water** is a first-person adventure based on the memoir of Boston King, a Black Loyalist who escaped slavery during the American Revolution. Find your shipmates, get to know a town on the Raritan, watch the ferry and make your escape. There is no combat. The chapter follows Boston from the pilot boat to his return to Violet in New York.

## Play

Use a desktop browser with WebGL 2 and graphics acceleration. **Begin voyage** starts at sea. **Practice → Market day** puts you beside the well in New Brunswick and leaves your journey alone. The direct route takes about half an hour in automated playthroughs. Set aside two hours or more to get to know the people behind the shop doors.

Walk with **W A S D**, look with the mouse, and **click** or press **E** to use what is in front of you. **M** unfolds the sketch. **H** asks for help. **P** pauses. There are controller bindings, subtitles and settings for camera motion.

The web version streams dialogue as you play. For the offline version, unzip the download and open `Low-Water.html`. No account or installation is required. Saves and picture notes live in your browser. Export a save before switching browsers or between the web and local versions.

- [Controls, saves, notes and accessibility](low-water/README.md) · [Player’s guide](review/Low-Water-guide.md) · [A two-hour route](review/Low-Water-guide.md#an-afternoon-in-brunswick)
- [King’s account and contemporary evidence](review/Brunswick-evidence.md) · [The original documents](low-water/archive/README.md)
- [How we reconstructed the town](review/Brunswick-making.md) · [Inside the houses and workshops](review/Behind-the-counters.md)
- [At work in Brunswick, two minutes of play with sound](https://github.com/mshafir/the-other-side-of-freedom/releases/download/v1.0.1/At-work.mp4) · [English captions](review/Movement-views/At-work.srt)
- [Taking turns at Martin’s board and Cilla’s table](https://github.com/mshafir/the-other-side-of-freedom/releases/download/v1.0.1/Taking-turns.mp4) · [English captions](review/Movement-views/Taking-turns.srt)
- [Movement and image comparisons](review/Movement-audit.md) · [Before and after](https://github.com/mshafir/the-other-side-of-freedom/releases/download/v1.0.0/Movement.mp4)

The story includes captivity, enslavement and the threat of forced separation. Supporting characters, conversations and much of the work in town are dramatized. King describes two crossings. We do not know his exact route. **History** in the game opens the original printed pages, maps and newspapers.

## Build

Use Node.js 24 and npm from a checkout of this repository. The models, voice takes and other game assets are included. No API keys or generation services are needed.

```sh
cd low-water
npm ci --ignore-scripts
npm run build:web
node web-check.cjs --assets
npm run build
```

The first build writes a static site in `low-water/dist/` for hosting under any path. The second writes the self-contained `low-water/Low-Water.html`. To run the browser tests, install Chromium with `npx playwright install chromium` and run `npm test`. See the [test guide](low-water/README.md#building-and-checking-the-chapter) for longer routes and visual checks. The [Pages workflow](.github/workflows/pages.yml) publishes the checked web build from `main`.

## License

The original game code and documentation are available under the [MIT License](LICENSE). See [credits and asset sources](CREDITS.md) for the fonts, software notices, recordings, models and archival material.
