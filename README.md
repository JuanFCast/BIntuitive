# BIntuitive

BIntuitive is a touch-friendly educational game for adults. Players listen to or read a short instruction and tap the correct answer. The experience is designed for iPad first and adapts to phones and desktop browsers.

**Live app:** [bintuitive.aumcrsp.com](https://bintuitive.aumcrsp.com)

## Audience and distribution

- **Built for adults (18+).** BIntuitive is made for learners aged 18 and over. It is not a children's app and is not presented as one: product copy, store listings and documentation speak to adult learners.
- **Headed for the app stores.** The target is Google Play and the Apple App Store, alongside the web version. The store build (`NEXT_PUBLIC_BUILD_TARGET=store`) is the one that will be submitted.
- **Friendly by design, Duolingo-style.** The interface is bright, simple and encouraging so that it feels intuitive from the first tap: short sessions, one clear task at a time, instant feedback, stars and unlocked levels. Friendly and playful does not mean childish.

## Features

- **English-first bilingual experience:** English is the default language and Spanish is available from the `EN/ES` switch on every screen.
- **Fully localized gameplay:** interface text, categories, instructions, hints, answers, accessibility labels, and speech all follow the selected language.
- **An account is required to play:** the welcome page at the site root offers creating a free account or signing in, and greets you by name once you are in. Every other screen except the account and legal ones sends signed-out visitors back there (`AccountGate`). Once signed in, the games also work offline.
- **Account deletion and legal pages:** a signed-in player can delete their account for good from Profile → Account, which removes their name, date of birth, email and password. The Privacy Policy (`/privacy`) and Terms of Use (`/terms`) are linked from the welcome page, the last sign-up step and Profile, in English and Spanish; `/privacy#delete` explains how to delete an account.
- **Accounts with Supabase:** sign-up is a four-step conversation — name, date of birth, email, password — with the BIntuitive bee asking one question at a time, honeycomb progress cells, a password-strength meter and no "repeat password" box. BIntuitive is for adults: anyone under 18 is stopped on screen and again by the database. Email confirmation and password recovery both use a 6-digit code typed in the app, so nobody is sent out to a browser; sign-in and sign-out are wired too. Without a configured Supabase project there are no accounts and the app opens without asking for one, which is only meant for development.
- **The honeycomb as the single hub:** every hexagon (lessons and games alike) is discovered and opened from the honeycomb, which lives at `/explore` and is where every house button, exit and "back to the start" inside the app leads. There is no separate games section.
- **11 activities:** Travel, Mental Math, Shades, Visual Agility, Type Rush, Word Scramble, Word Search, Memory, Steady Hand, Coloring, and Word Bridge.
- **Word Bridge (BIntuitive Plus):** practice the other language — Spanish when the app is in English, English when it is in Spanish. Levels 1 to 3 match words with their translation (with pictures, then without, adding verbs and adjectives); level 4 plays the word out loud and you choose what it means; level 5 builds whole sentences tile by tile, with two tiles that do not belong. It is the Plus game: locked in store builds that sell BIntuitive Plus, and open to everyone anywhere else.
- **5-round sessions:** players receive two attempts per question and a helpful hint after the first incorrect answer.
- **Gentle adaptive difficulty in the question lessons:** the level increases after two consecutive first-try answers and decreases after a missed question, with 3 options on the first level and 4 from the second. The seven standalone games work the other way round — see below.
- **Difficulty is chosen, not assigned:** every standalone game opens on a five-step level picker, the chosen step stays fixed for the whole session, and two stars out of three unlock the next one. What a step changes is the mechanic, never just the size: Visual Agility goes from 4 to 12 symbols and then rotates and rescales them, Word Scramble adds letters that do not belong to the word and finally hides the picture, Word Search fills the same grid with more words and stops naming them in the list, and Type Rush starts with single lowercase words before adding capitals and punctuation.
- **Visual Agility:** a local, touch-first matching challenge where two cards share exactly one symbol and mistakes add a one-second penalty. Cards carry 4 to 12 symbols depending on the level, laid out straight on the first step and rotated and rescaled from the fourth.
- **Type Rush:** a typing challenge with live speed, accuracy, progress, and mistake feedback in English or Spanish. The first steps are single lowercase words for players still hunting for the keys; capitals and punctuation only arrive at level 4.
- **Word Scramble:** a 10-word spelling challenge where players tap large letter tiles in order to build a word, with a picture clue, spoken word, and undo and clear controls. Two decoy letters join the tray at level 4 and three at level 5, where the picture is hidden and only the clue is left.
- **Word Search:** a three-puzzle session where players trace hidden words with a finger across a generated letter grid, with words running across, down, diagonally, and backwards as the level rises. The grid never grows past ten columns: the last two steps add more words and stop naming them in the list, which only says what each one is and how many letters it has.
- **Steady Hand:** five levels of dotted paths — straight, diagonal, curved, zigzag and long — traced with a finger or a mouse through pointer events. A visible tolerance lane decides how well the path was followed, stars reward the accuracy, and the word of the picture is spoken and shown with its translation.
- **Memory:** a vertical board of twelve cards where six pairs hide behind the honeycomb, tries and time are counted, and each pair is read out loud in the chosen language.
- **Coloring:** eleven paint-by-number pages with a stained-glass look, from about 25 areas on the first level to about 60 on the last, painted with a finger or a stylus in up to three brush sizes. Each group of areas gets a colour that makes sense for it, so the same page comes out different every time. The areas are read from the picture itself, the paint only takes inside the area being coloured, and the player paints every bit of it: nothing fills itself in.
- **Bilingual speech:** the Web Speech API automatically selects an English or Spanish voice when available, with a button to repeat each instruction.
- **Positive feedback:** encouraging messages, animations, confetti, and no punitive language.
- **BIntuitive identity:** a black-and-yellow B mark with a graduation cap is used throughout the product, app icon, and navigation.
- **Activity icons:** every honeycomb tile, game introduction and the welcome page use one flat icon per activity, kept in `public/art/hexagons/`.
- **Social sharing:** Open Graph and Twitter cards use the official BIntuitive brand mark, with favicon and Apple touch icon support.
- **Player profile:** a name, an avatar and the date you started. The profile screen shows them next to your stars and lessons.
- **Favourites and two views of Explore:** the honeycomb can be swapped for a list that shows each activity's description, and the choice is remembered. Activities are starred from the list — the honeycomb shows which ones are favourites but keeps its tap targets big and single-purpose — and a filter narrows Explore to them.
- **Progress that follows the account:** games save on the device and a copy is kept in the account, so signing in on another device brings back levels, stars, best marks, profile and favourites. Merging two devices always keeps the best of each, playing offline syncs later, and two people can share a device without mixing. On each device, total stars, recent sessions, per-category levels, every game's chosen and unlocked level with its best marks, language preference, mute preference, favourites, and the Explore view are stored in `localStorage`, each under its own key.
- **Exit confirmation:** leaving a lesson or a game in progress asks first, so a stray tap cannot throw away the session. The introduction and the results screens leave straight away.
- **Privacy-friendly:** the web version has no ads, payments or analytics SDKs. Accounts store the name, date of birth, email and game progress; preferences stay on the device. The store app can include ads and a subscription, both off unless their keys are set at build time.

## Tech stack

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Web Speech API and Web Audio API
- Browser `localStorage`
- Supabase Auth (`@supabase/supabase-js`), from the browser only

## Run locally

Requirements:

- Node.js 20 or newer
- npm

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Android app (Capacitor)

The store app is the same code: the store build exported as static files and wrapped by
Capacitor, with everything bundled inside the app so it works offline.

1. Install [Android Studio](https://developer.android.com/studio) (it brings the Android SDK) and
   a JDK 21, such as [Temurin](https://adoptium.net/temurin/releases/?version=21). The Java bundled
   with recent Android Studio versions is too new for this Gradle: choose the JDK 21 in
   *Settings → Build Tools → Gradle → Gradle JDK*.
2. `npm run app:sync` builds the store version (`out/`) and copies it into `android/`.
3. `npm run app:android` opens the project in Android Studio; press ▶ to run it on an
   emulator or on a phone connected by USB with developer mode on.

BIntuitive Plus (the monthly subscription, through Google Play and RevenueCat) is only in store
builds made with `NEXT_PUBLIC_REVENUECAT_ANDROID_KEY`, the public `goog_` key. Without it there is
no Plus screen and nothing is locked.

Ads (AdMob, one full-screen ad after each finished game, followed by the Plus offer; none with Plus) are only in store
builds made with `NEXT_PUBLIC_ADMOB_ANDROID_INTERSTITIAL`. The AdMob app ID lives in
`android/app/src/main/res/values/strings.xml` and must belong to the same account. Always use Google's
test unit from `.env.example` while developing; it works with any app ID.

The web build does not change: without `NEXT_PUBLIC_BUILD_TARGET=store` it keeps its server and
its redirects.

### Accounts (Supabase)

Without any configuration the app runs with no accounts, for development only. To turn them on:

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in the **Project URL** and the **anon / publishable key** from *Project Settings → API*. Both are public by design. Never put the `service_role` or `secret` key in the app.
3. Run the files in `supabase/migrations/` once each, in order, in the project's *SQL Editor*. They create the `profiles` table with row-level security and the trigger that rejects anyone under 18, the function that deletes your own account, and `player_saves`, where progress is stored.
4. In *Authentication → URL Configuration*, set the Site URL to the production domain and add `http://localhost:3000/**` and the production domain with `/**` to the redirect URLs.
5. In *Authentication → Emails → Templates*, paste `supabase/templates/confirm-signup.html` into **Confirm signup** and `supabase/templates/reset-password.html` into **Reset password** (the subject is in each file's header), and set *Email OTP Length* to 6.
6. Restart `npm run dev`. The same two variables must be set wherever the app is built for production.

To test on an iPad or phone connected to the same Wi-Fi network, start the development server and open `http://<computer-ip>:3000` in the device browser.

## Production build

```bash
npm run build
npm start
```

`npm run lint` runs ESLint over the project with `next/core-web-vitals` and `next/typescript`.
Unused imports and variables are errors, not warnings: they are what the linter was added to
catch, and a warning nothing breaks on piles up until nobody reads it. Prefix a name with an
underscore to say it is deliberately unused.

`npm run validate:content` checks the educational content: unique ids, answers that exist among
their options, English copy present for every Spanish question, words in NFC and within their
language alphabet, enough content per level to build a session, every option having something to
show, each `imageSrc` pointing at a drawing that really exists in `public/art/`, and the English
layer never labelling an option that the Spanish source leaves unlabelled. The banks stay separate — the
question bank, Word Scramble, Word Search, Typing, Visual and Coloring each keep their own
shape.

`npm run check:migration` proves that updating the app never loses anybody's progress,
`npm run check:sync` that merging the progress of two devices never takes anything away, and
`npm run check:tracing`, `check:memory`, `check:coloring` and `check:levels` protect the rules of
the shared difficulty scale: the level tables, the star thresholds, that two stars out of three
unlock the next step and that nothing ever re-locks one, that a record is only compared against
the step it was set on, and that saving one game never touches another's progress. The first
three also guard their own geometry — the board, the shape of a path, how colour is dealt — which
is why they have a script each; `check:levels` covers the four games that joined the scale later,
because what has to be protected in all four is the same scale.

The production build validates TypeScript, generates the application routes, and prepares the optimized Next.js output.

## Project structure

```text
src/
  app/                  # Home, play routes, metadata, social cards, and icons
    page.tsx            # The public welcome page
    LandingClient.tsx   # Identity, and the three doors into the app
    signin/, signup/, forgot-password/   # Accounts: sign in, four-step sign-up, recovery
    reset-password/     # Choose a new password after typing the email code
    auth/callback/      # Where the sign-up confirmation link lands
    explore/            # The honeycomb that lists every hexagon
    HomeClient.tsx      # The honeycomb itself
    hexagons/           # A former address of the honeycomb: same screen, canonical to /explore
    game/               # Play routes
      page.tsx          #   Question categories: /game?hexagon=<slug>
      visual/           #   Visual Agility
      typing/           #   Type Rush
      word-scramble/    #   Word Scramble
      word-search/      #   Word Search
      memory/           #   Memory
      tracing/          #   Steady Hand
      coloring/         #   Coloring
      word-bridge/      #   Word Bridge (BIntuitive Plus)
  components/           # Brand mark, hexagon cards, answers, feedback, results...
  data/
    categories.ts       # Base category definitions
    questions.ts        # Spanish source question bank
    localization.ts     # English category, question, option, and accessibility copy
                        # (artwork for the questions lives in public/art/)
  lib/
    account.ts          # The account: session, sign-up, sign-in, sign-out, password
    supabase.ts         # The Supabase client, or null when no project is configured
    coloringGame.ts     # Coloring pictures, areas found in the image, real-world colours, and brushes
    exploreView.ts      # Whether Explore is shown as the honeycomb or as a list
    favorites.ts        # Which hexagons are starred on this device
    gameEngine.ts       # Question selection and adaptive difficulty
    i18n.tsx            # Language provider and interface translations
    language.ts         # Shared language type
    letters.ts          # Unicode-safe letter splitting shared by the word games
    speech.ts           # English and Spanish speech synthesis
    sounds.ts           # Generated interaction and celebration sounds
    storage.ts          # Progress and mute persistence
    typingGame.ts       # Typing banks per level, passages, and statistics
    visualGame.ts       # Visual cards, symbols, levels, and matching logic
    wordScramble.ts     # Bilingual word bank, letter tiles, levels, and decoys
    wordSearch.ts       # Bilingual word bank, board generator, levels, and selection
    wordBridge.ts       # English–Spanish word pairs, sentences, and the five Word Bridge levels
```

The Visual Agility and Type Rush hexagons adapt the core game mechanics from
[Avíspate](https://github.com/JuanFCast/avispate-visual) and
[TypeRush](https://github.com/JuanFCast/TypeRush). BIntuitive includes only their
local educational gameplay: no wallets, payments, rankings, accounts, blockchain,
or remote backend services are included.

## Localization

The application uses English by default and stores the selected language under `bintuitive-language` in `localStorage`.

Interface translations live in `src/lib/i18n.tsx`. Question and category translations live in `src/data/localization.ts`. The original Spanish question bank remains in `src/data/questions.ts`.

When adding a question:

1. Add the Spanish source question and options to `src/data/questions.ts` using the `Question` type.
2. Point each option at its drawing with `imageSrc`, filename and extension included
   (`public/art/places/` and `public/art/colors/`). The swatches are hand-written SVG, because the
   vector is what guarantees the exact shade being asked about; the five landscapes are 384 px PNG
   illustrations. Text answers have no drawing, only a `label`.
3. Leave `label` out whenever the label would be the answer, such as the name under a colour
   swatch. Use three options on level 1 and four on levels 2 and 3.
4. Add the matching English instruction and hint to `englishQuestions` in `src/data/localization.ts`.
5. Add English option labels and accessibility descriptions to `englishOptions` when the option ID is new.
   Figures, prices and times need none: they read the same in both languages.
   Do not add a label there if the Spanish option has none.
6. Run `npm run validate:content`, then `npm run build` to verify the content and types.

### Adding a Word Scramble word

The Word Scramble bank is not a translation: each language has its own words in
`WORD_BANK` inside `src/lib/wordScramble.ts`. A new entry needs an `id`, the
`word` in uppercase, an `emoji`, a short `clue` written in that language, and a
`tier`: 1 for 3-4 letters, 2 for 5-6 letters, 3 for 7-8 letters. It is called a
tier and not a level on purpose: **the game has five steps and the bank three**,
because the top three steps share the long words and differ in the help they
take away.

Spanish words are spelled correctly, accents included: the allowed alphabet is
`A-Z` plus `Á É Í Ó Ú Ñ Ü`, and a word is never simplified to avoid a character
(`ÁRBOL`, not `ARBOL`). Each of those counts as one letter and gets its own
tile, so `PINGÜINO` is eight letters and `Ñ` is never treated as `N`. Words and
clues must be written in NFC (precomposed `Á`, not `A` plus a combining accent);
`getWordLetters` normalizes to NFC before splitting, and it never strips
diacritics.

### Adding a Word Search word

The Word Search bank is its own list in `WORD_SEARCH_BANK` inside
`src/lib/wordSearch.ts`: it is neither the Word Scramble bank nor a
translation of it. A new entry needs an `id`, the `word` in uppercase, an
`emoji` for the word list, and a `tier`: 1 for 3-5 letters, 2 for 5-7, 3 for
6-8. As in Word Scramble it is **a tier of the bank, not a game level**, and a
word never exceeds the smallest grid of the steps that draw from its tier.

Spanish spelling rules are the same as in Word Scramble: `A-Z` plus
`Á É Í Ó Ú Ñ Ü`, written in NFC, never simplified to dodge a character. Both
games split words with `getWordLetters` from `src/lib/letters.ts`, so `Ñ` is
one letter and never an `N`, and the board fills empty cells with an alphabet
that includes the accented letters in play, so an accent never gives a word
away.

## Gameplay model

Each hexagon type runs its own session length, defined in one place per game.

### Question lessons (Travel, Mental Math, Shades)

`ROUNDS_PER_SESSION` in `src/lib/gameEngine.ts`.

- Each session contains 5 unique questions, drawn from 24 per category (72 in all).
- Each question allows up to 2 attempts.
- Correct first attempts contribute to the difficulty streak.
- Two consecutive first-try answers increase the category level, up to level 3.
- A fully missed question decreases the level, down to level 1.

### Word Scramble

`WORD_SCRAMBLE_WORDS_PER_SESSION` in `src/lib/wordScramble.ts`.

- Each session contains 10 words, and a word never repeats within a session.
- A word cannot be failed: a wrong letter is rejected and counted as a mistake.
- Two words solved with no mistakes increase the level, up to level 3.
- Three or more mistakes on a single word decrease the level, down to level 1.
- The level and the best "perfect words" score are stored locally.

### Word Search

`WORD_SEARCH_BOARDS_PER_SESSION` in `src/lib/wordSearch.ts`.

- Each session contains 3 generated puzzles, and a word rarely repeats between
  them: the words already used are excluded while the bank has alternatives.
- Level 1 is a 7x7 grid with 4 words running only across and down. Level 2 is
  9x9 with 6 words, diagonals, and some backwards directions. Level 3 is 10x10
  with 7 words in all eight directions.
- A wrong selection is never punished beyond a visual flash and the counter.
  Re-selecting a word already found is ignored, not counted as a mistake.
- Two puzzles solved with no wrong selections increase the level, up to 3.
- Five or more wrong selections in a single puzzle decrease the level, down to 1.
- The level and the best "words found" score are stored locally, in their own
  `wordSearch` field: Word Scramble progress is never read or overwritten.

Progress is stored locally in every case, and the games keep working if storage
is unavailable.

## Deployment

The production application is available at
[bintuitive.aumcrsp.com](https://bintuitive.aumcrsp.com). The public custom
domain is delivered through AWS CloudFront. Vercel is not part of the current
deployment architecture.

```text
AWS deployment → AWS CloudFront → bintuitive.aumcrsp.com
```

The AWS deployment workflow and infrastructure configuration are managed
outside this repository; no deployment-as-code configuration is currently
tracked here.

CloudFront delivers the application, which is a static build with no server
of its own. Accounts use Supabase Auth directly from the browser, so the build
needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; without
them it would ship with no accounts and no gate. The profile, the progress and the preferences are
still stored locally in the browser, each under its own key.

## Credits

Activity icons in `public/art/hexagons/` are adapted from
[Twemoji](https://github.com/twitter/twemoji), © Twitter and contributors,
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They
were recoloured, reframed and combined with additional shapes for BIntuitive.
