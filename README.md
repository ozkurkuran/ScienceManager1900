<p align="center">
  <img src="docs/readme/banner.jpg" alt="The same laboratory in 1900, 1955 and 2020, and the Future lab in 2041" width="100%">
</p>

<h1 align="center">ScienceManager1900</h1>

<p align="center">
  <b>Rent a room in 1900. Live through 127 years of science.</b><br>
  An open-source science and laboratory management game that runs in your browser.
</p>

<p align="center">
  <a href="https://game.mikroscix.com/play"><img alt="Play in your browser" src="https://img.shields.io/badge/Play-game.mikroscix.com-0364cf?style=for-the-badge"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: AGPL-3.0-only" src="https://img.shields.io/badge/license-AGPL--3.0--only-55a9f2?style=flat-square"></a>
  <img alt="Runs in the browser, installs as an app, works offline" src="https://img.shields.io/badge/browser%20%C2%B7%20PWA%20%C2%B7%20offline-0b1727?style=flat-square">
  <img alt="7 languages" src="https://img.shields.io/badge/languages-7-0b1727?style=flat-square">
  <a href="CHANGELOG.md"><img alt="Changelog" src="https://img.shields.io/badge/changelog-releases-e2b866?style=flat-square"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.tr.md">Türkçe</a>
</p>

---

Start with one researcher in a rented room. Pick a question, buy instruments, take readings week by week and publish before your rivals do. News reaches you as slowly as the era allows, so a telegram from Berlin may tell you a week too late that someone else got there first. Hire real scientists from the archive, grow the building floor by floor, and turn a small laboratory into an institute that reaches 2026.

History ends in 2026, but your institute need not. The same team, money and building can carry on to 2100 with 1,056 research questions and 132 researchers invented for the game. The Future lab, a separate mode, offers 132 short scenarios set in the same years.

<table>
  <tr>
    <td align="center"><b>22</b><br>branches of science</td>
    <td align="center"><b>1,622</b><br>research questions</td>
    <td align="center"><b>280+</b><br>real scientists to hire</td>
    <td align="center"><b>1900 → 2100</b><br>one career</td>
  </tr>
</table>

<p align="center">
  <img src="docs/readme/lab.jpg" alt="The graphic interface in 1935: an institute laboratory with seven instruments, an evidence chart and a paper ready to submit" width="100%">
</p>

## How a research project works

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>1 · Measure</h3>
      Choose a question that is open in your year, assign people and instruments, and collect readings. Evidence climbs a ladder from <i>insufficient</i> to <i>reproducible</i>. There are no percentages and no hidden scores: you only see what the institute knows.
    </td>
    <td width="33%" valign="top">
      <h3>2 · Get the news</h3>
      Letters, telegrams and journals arrive with a delay that depends on the channel and the era. Rival institutes work on the same questions, and their papers reach you late.
    </td>
    <td width="33%" valign="top">
      <h3>3 · Publish</h3>
      Compare journals, submit and wait for peer review. Publication brings citations and reputation. When another institute confirms your result independently, it grows stronger.
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/readme/inbox.jpg" alt="The inbox: internal reports, letters and journal notices sorted by arrival date" width="49%">
  <img src="docs/readme/literature.jpg" alt="Literature: papers from other institutes that have reached you, with a journal page open" width="49%">
</p>

## Science, year by year

Questions open in their own time. A physicist in 1900 asks about the transmutation of elements; in 1995 biologists search sequence databases. A few of the questions the game opens in each era:

| Branch | 1900 | 1946 | 1995 | 2021 |
|---|---|---|---|---|
| Physics | Spontaneous element transmutation | Microwave shift in hydrogen fine lines | Neutrino direction asymmetry in water | Galactic neutrino map in ice detector |
| Chemistry | Effective concentration in solutions | Diffraction of a small-drug crystal | Simplified gradient approximation | Constrained generative crystal design |
| Biology | Discrete trait transmission in hybrids | Folding angles in peptide backbones | Gapped sequence database search | End-to-end gapless human genome |
| Astronomy | Southern spectra | A hot beginning predicted | Optical afterglow | Shadow of the galactic centre |
| Medicine | Agglutination groups in human blood | Randomly allocated clinical trial | Preclinical selective kinase blockade | Partial-protection child malaria vaccine |
| Computing | Questions of decidability | Early stored-program computers | Link ranking | Arrays of logical qubits |

You start with physics, chemistry, biology, medicine or mathematics. Astronomy, earth sciences, materials, computer science, artificial intelligence, neuroscience and the other branches open as you hire specialists. The questions are drawn from the history of science; the institutes, scores and outcomes in the game are fictional.

## Real scientists, as archive cards

Albert Einstein, Lise Meitner, Barbara McClintock, Alan Turing, Rosalind Franklin, Chien-Shiung Wu, Aziz Sancar and more than 270 others answer your job adverts in their own era. You meet them through archive cards that say what they work on and who they collaborate with, then decide whom to bring onto your team.

## From a rented room to an institute

<p align="center">
  <img src="docs/readme/growth.jpg" alt="Four stages of the building: a rented room, a laboratory floor, a building with wings, and an institute with an observatory dome" width="100%">
</p>

Funding calls, salaries, upkeep and cash runway decide how fast you grow. Lay out instruments in the lab, keep them calibrated in the workshop, and watch the room change with the times: gas lamps give way to fluorescent tubes, the galvanometer to the oscilloscope, the notebook to the screen.

## Play anywhere, your way

<p align="center">
  <img src="docs/readme/phones.jpg" alt="The game on a phone: laboratory, inbox and building screens" width="100%">
</p>

- **Browser, phone and tablet.** Install it like an app and keep playing offline.
- **Your save stays with you.** Careers are stored on your device, with ten save slots and JSON backups. No account needed. The live site counts page visits with Cloudflare; the game itself sends nothing about your career.
- **Two interfaces, one game.** Play the Graphic interface to see your laboratory, or the Text interface for tables and reports. Switch at any time.
- **Seven languages.** Türkçe, English, Deutsch, Français, Español, Nederlands and Italiano.

<p align="center">
  <img src="docs/readme/text-interface.jpg" alt="The Text interface: side menu, game guide and institute overview" width="100%">
</p>

## Run it locally

You need Node.js 22.19 or newer. Python 3.11 or newer is needed for the data tools and the full test suite.

```bash
npm ci
npm run dev
```

Then open <http://127.0.0.1:5173/> in your browser. Useful commands:

```bash
npm run typecheck   # TypeScript
npm test            # unit tests
npm run test:e2e    # browser tests (run `npx playwright install chromium` once)
npm run build       # static build in apps/web/dist
```

On Windows PowerShell, use `npm.cmd` instead of `npm`.

## How it is built

| Part | What it does |
|---|---|
| [`packages/engine`](packages/engine) | The weekly simulation: pure functions over one world object, run in a Web Worker |
| [`packages/content`](packages/content) | Versioned game data: branches, research questions, scientists, instruments, balance |
| [`packages/contracts`](packages/contracts) | Shared data types |
| [`apps/web`](apps/web) | React 19 + TypeScript + Vite, IndexedDB saves, service worker for offline play |
| [`apps/rooms`](apps/rooms) | Local emulator for an experimental two-player room |
| [`tools`](tools) | Data preparation, balance runs and simulations |

Developer notes (in Turkish): [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) · [Science content](SCIENCE.md) · [Catalog workflow](DATA.md) · [Career mode](CAREER.md) · [Plans](PLANNING.md)

## Contributing

Bug reports, corrections and ideas are welcome in [Issues](https://github.com/ozkurkuran/ScienceManager1900/issues). Some places where help is especially useful:

- **Science content.** A research question that is wrong for its year, a missing milestone, a better description of an instrument.
- **Translations.** Interface strings live in [`apps/web/src/locales`](apps/web/src/locales).
- **Playtesting.** Tell us where a career felt too easy, too slow or confusing.

## License

The original code, game data and artwork are licensed under [GNU AGPL-3.0-only](LICENSE). If you run a modified version for other people over a network, point the source link in Settings to your own repository so players can get that version's source.

Third-party material keeps its own license. [Portrait sources](docs/PORTRAITS.md) and [credits](apps/web/src/portraits/credits.json) list the origin and license of each sketch. Licenses for dependencies, fonts and icons are in their packages.

<p align="center">
  <sub>A <a href="https://mikroscix.com">MikroSciX</a> project · <a href="https://game.mikroscix.com">game.mikroscix.com</a></sub>
</p>
