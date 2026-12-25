---
name: Soul Shades
description: Recording artists catalogued like a museum collection, white galleries by day and The Met after hours.
colors:
  gallery-wall: "#ffffff"
  stone-stage: "#f4f1ec"
  gallery-ink: "#171513"
  ink-secondary: "#4d4740"
  ink-tertiary: "#6b645b"
  hairline-rule: "#e3ded6"
  rule-strong: "#cfc8bd"
  brand-gold: "#C6A07A"
  deep-gold: "#8a6240"
  night-black: "#0a0805"
typography:
  display:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "clamp(60px, 6.6vw, 96px)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "clamp(44px, 5.2vw, 84px)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "clamp(26px, 2.6vw, 38px)"
    fontWeight: 400
    lineHeight: 1.28
  byline:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "14.5px"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0em"
  caption:
    fontFamily: "'Mona Sans', system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
  button: "2px"
  round: "50%"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  section: "clamp(88px, 10vw, 140px)"
  wrap: "1360px"
  hero-wrap: "1520px"
components:
  button-primary:
    backgroundColor: "{colors.gallery-ink}"
    textColor: "{colors.gallery-wall}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.deep-gold}"
    textColor: "{colors.gallery-wall}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.gallery-ink}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.gallery-ink}"
    textColor: "{colors.gallery-wall}"
  button-round:
    backgroundColor: "transparent"
    textColor: "{colors.gallery-ink}"
    rounded: "{rounded.round}"
    size: "46px"
  nav-book:
    backgroundColor: "{colors.gallery-ink}"
    textColor: "{colors.gallery-wall}"
    rounded: "{rounded.button}"
    padding: "12px 20px"
  thumb:
    backgroundColor: "{colors.stone-stage}"
    rounded: "{rounded.none}"
    size: "64px"
  stage-frame:
    backgroundColor: "{colors.stone-stage}"
    rounded: "{rounded.none}"
---

# Design System: Soul Shades

Scope: this system is the home page only, everything inside the `.mx` page wrapper (src/home/museum.css). Every other route still runs the older dark system in src/index.css (black ground, Bebas Neue display, gold gradient). Do not apply these tokens to other pages until a page is deliberately moved into the museum world.

## Overview

**Creative North Star: "The Collection Object"**

The act is presented the way a great museum presents a work: one photograph on a warm stone stage, a wide title, and a precise label of checkable facts. Daylight galleries come first, white walls with hairline rules, ink type and almost no color. Gold appears as a thin rule or a fill, never as decoration. Authority comes from restraint and exactness, not from scale effects or darkness.

The page then turns to night. An "After hours" act opens on The Met's Fifth Avenue facade after dark and carries the existing dark modules (videos, store, services, FAQ, booking) with the gallery's Caslon lettering, so the two halves read as one building at two hours of the day.

Density is generous: big gutters, long section padding, one idea per room. Photography is evidence of rooms played, never mood stock and never wedding-led.

**Key Characteristics:**
- White wall and stone stage, ink type, gold reserved for rules, fills and links.
- Mona Sans throughout: its widest cut (125%) for titles, normal width for everything else.
- Object labels: bold term, then value, with rules between. Never tracked caps.
- Square photographs and cards; only buttons carry a 2px corner.
- A day-to-night turn at "After hours", lettering continuous across it.

## Colors

A near-monochrome gallery palette of warm whites and warm blacks, with one brand gold split into a fill tone and a text tone.

### Primary
- **Brand Gold** (#C6A07A): the established Soul Shades gold. In the galleries it is a material, not a text color: the 2px rule that opens a label list or a quote credit, the inset underline on a selected thumbnail or event card, link underlines on hover, the text-selection tint. On night black it may also color link text on hover.
- **Deep Gold** (#8a6240): the text-safe gold for the light walls. Text links ("View this photo", artist sites, "more" links), focus outlines, and the hover fill of solid buttons.

### Neutral
- **Gallery Wall** (#ffffff): the default page and top-bar ground.
- **Stone Stage** (#f4f1ec): the warm stage behind photographs, and alternating section grounds (new release, client quotes). Also the night act's text color.
- **Gallery Ink** (#171513): titles, primary text, filled buttons, selected borders.
- **Ink Secondary** (#4d4740): body copy, values in label lists, nav links at rest.
- **Ink Tertiary** (#6b645b): credits, counters, quiet metadata.
- **Hairline Rule** (#e3ded6): 1px dividers, the top bar's bottom edge, thumbnail borders.
- **Rule Strong** (#cfc8bd): stronger strokes such as carousel arrow borders.
- **Night Black** (#0a0805): the After hours ground and the base of its bottom-up photo scrim.

### Named Rules
**The Two Golds Rule.** Brand Gold is for rules and fills; Deep Gold is for text on light grounds. Brand Gold text on white or stone is not legible and is not used.

**The Quiet Wall Rule.** In the galleries, color beyond ink and stone appears only as gold rules, gold links and photographs. No tinted panels and no gradient fills on panels or headings.

Wordmark: Bebas Neue, SOUL in ink and SHADES in the brand gold gradient (#E2C8AA to #C6A07A to #8A6240), the same on the white bar as on every other page. The wordmark is the one place a gradient appears in the galleries.

## Typography

**Display Font:** Mona Sans at font-stretch 125%, weight 500 by day and 600 by night, tracking -0.035em
**Body Font:** Mona Sans at normal width

**Character:** one variable family with a width axis. Titles are wide and close-set, facts are plain. In the screening room the width and weight of each letter follow the sound of the film that is playing. The logo keeps Bebas Neue.

### Hierarchy
- **Wordmark** (Bebas Neue 400, clamp(84px, 11.5vw, 176px), 0.82): the page title, "Soul Shades", set as the logo on the hero film.
- **Display** (400, clamp(60px, 6.6vw, 96px), 0.92): large wide titles. The After hours title uses the same voice at clamp(60px, 8vw, 96px), 0.95.
- **Headline** (400, clamp(44px, 5.2vw, 84px), 0.98): section titles in the galleries. A small variant runs clamp(28px, 2.4vw, 36px) at 1.1. In the night act, section titles run clamp(40px, 4.6vw, 68px) at 1.
- **Title** (500 wide, clamp(26px, 2.6vw, 38px), 1.28): client quotes and the artists' wall-text lead (clamp(24px, 2.4vw, 34px), 1.3). Artist names in portraits at 30px, event card titles at 22px.
- **Byline** (500 sans, 21px, 1.3): the line under the display title.
- **Body** (400, 17px, 1.65): ledes and section copy, max 44 to 52ch. Wall-text columns at 15.5px, 1.7.
- **Label** (700, 14.5px, no tracking, sentence case): the term in a label list; values sit beside it at 400 in Ink Secondary.
- **Caption** (400, 13.5px, 1.5): photo captions; credits at 12.5px in Ink Tertiary. Counters use tabular figures.

### Named Rules
**The Object Label Rule.** Facts are set as a definition list: bold term, plain value, a 2px Brand Gold rule above the list and 1px hairlines between rows. Terms are sentence case at normal tracking. Titles of works are italic citations.

**The No Overline Rule.** Section titles stand alone. No small label, kicker or tracked caps line sits above a heading; the night act hides the older dark components' labels for this reason.

## Layout

Content sits in a 1360px wrap with a fluid gutter of clamp(20px, 4vw, 56px); the hero runs wider at 1520px. Sections are separated by long vertical padding, clamp(88px, 10vw, 140px) and up to clamp(96px, 11vw, 150px), and by alternating wall and stone grounds rather than borders.

The hero is the film: the Get Up visualizer loop runs full width under the top bar at the viewport's height (at least 560px), with two dark washes (from the foot and from the left) under the type. The wordmark sits on it in Bebas Neue at clamp(84px, 11.5vw, 176px), SOUL in light stone and SHADES in the brand gold gradient with a soft drop shadow, then the lede, which opens on the artists' names set in the serif at 1.3em, a light solid button and a ghost button. A chapter rail (Studio, Canvas, Skyline) runs along the foot: 2px tracks that fill in Brand Gold with the video clock, each one a button that jumps to its chapter, beside a square play and pause control. On scroll the film draws in from the sides onto the stone wall (a scroll-driven clip-path, skipped where unsupported or under reduced motion). Two-column splits repeat for the release and quotes; artist wall text runs as a serif lead over three sans columns, followed by the label list; portraits sit in two columns at 4:3.

The planner ("Plan your night") is a white panel with a gold top rule that rises 64px over the foot of the film (40px on phones), on a stone strip so the wall runs unbroken. A wide title, an event-type select and a date field (48px, hairline strong border, gold focus ring) and a solid ink button sit in one row; the four practical facts run beneath in hairline-divided columns with serif titles. Its button hands the type and date to the booking form, which opens filled in with the cursor on the name field.

The release cover hangs under a gallery light: a warm pool of light on the stone above it, a layered soft shadow down the wall, and on a mouse a few degrees of turn toward the pointer with a soft-light sheen, skipped under reduced motion. A caption under it links back to the film's Canvas chapter, and a "Watch the visualizer" button opens the official video with sound in a screening room over the page: a dark backdrop, the serif title, a square close button and a 16:9 player under a gold rule, loaded only when opened and unloaded on close.

Below 1000px every split stacks. Below 600px the film plays a 3:4 portrait cut and the hero buttons stretch to share the row. Below 640px portraits go to one column, label-list term columns narrow from 92px to 78px, and buttons stretch to share the row.

## Elevation & Depth

The galleries are flat. Depth comes from ground changes (white wall to stone stage) and hairline rules, not shadows. The single exception is the album cover on the stone release section, which hangs like a framed object with a soft drop shadow. The night act gets its depth from photography under a bottom-up scrim.

### Shadow Vocabulary
- **Hung object** (`box-shadow: 0 24px 48px -28px rgba(23,21,19,0.45)`): the release cover only.
- **Selected underline** (`box-shadow: inset 0 -3px 0 #C6A07A`): the selected state on thumbnails and event cards; a mark, not elevation.

### Named Rules
**The Flat Gallery Rule.** Cards, frames and panels carry no shadow. If something must stand out, change its ground or its rule, not its elevation.

## Shapes

Square by default. Photographs, stage frames, thumbnails, event cards and call-to-action panels have 0 radius. Rectangular buttons carry a barely softened 2px corner. Circular controls (carousel arrows, quote navigation) are full circles. Borders are 1px hairlines; the only heavier stroke is the 2px gold rule that opens a label or a credit.

## Components

### Buttons
Precise and plain, like museum wayfinding.
- **Shape:** nearly square (2px), 48px tall, 22px side padding, 600 weight at 15px, optional 18px icon with a 10px gap.
- **Primary (solid):** Gallery Ink fill, white text. Used once per group for the booking action.
- **Hover / Focus:** solid hover moves to Deep Gold fill; focus shows a 2px Deep Gold outline offset 3px. Press scales to 0.97.
- **Outline:** 1px ink border, transparent fill; hover fills ink with white text.
- **Round:** 46px circle, 1px ink border; hover fills ink. For previous and next.

### Navigation
White top bar with a hairline bottom edge, no blur. Links in Mona Sans 500 at 14.5px, Ink Secondary, sentence case; hover darkens to ink and reveals a Brand Gold underline offset 6px. A solid ink "Book" button (2px, 12px by 20px) ends the bar and turns Deep Gold on hover.

### Collection Viewer (signature)
A stone frame holding one contained photograph, a caption line with a Deep Gold "View this photo" link and the photographer credit, and a strip of 64px square thumbnails with a counter. Selecting a thumbnail crossfades the stage (opacity and a 6px blur clearing over 0.7s on the shared ease-out curve) and updates the caption and credit. The selected thumbnail gets an ink border and the gold inset underline. Reduced motion falls back to a 0.2s plain fade.

### Object Label
The definition list described in Typography: 92px term column, 16px gap, 11px row padding, 2px gold top rule, hairline rows. Also used for event specs in "Where we've played".

### Cards / Containers
- **Corner Style:** square (0).
- **Background:** Gallery Wall on wall sections; Stone Stage for call-to-action panels.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px hairline; selected cards take an ink border and the gold inset underline.

### Portrait
4:3 photograph on stone that slowly scales to 1.03 on hover (0.9s), then a wide name at 30px, role in Ink Secondary, and a Deep Gold site link that underlines on hover.

### After Hours Panel
Full-bleed night photograph (up to 92svh) under a Night Black scrim graded from 0.94 at the bottom to 0.15 near the top. Wide title and copy in Stone Stage, links in 600 sans with a gold underline that brightens to Brand Gold on hover.

### The Player (signature)
`SoundFilm.tsx`, used for every film on our own site: home screening room, clip pages, release page. The logo sits top left over a dark wash. The film's own sound is its timeline, as on Julie's site: thin upright bars in the row of controls, which sits straight on the picture over a dark fade (never in a box), quiet white that turns gold as it plays, and you drag it to move (`SoundBars.tsx`). No wave or other drawing over the picture. The logo is small in the corner. Logo and controls belong to the picture (`.film-picture`), never to the space around it, so they fit an upright clip. The photo and video viewer uses the same player, and the small silent loops carry the same bars. Key moments (`src/data/moments.json`) are small dots under the wave, named under the pointer, with the current one shown above the controls (it opens a panel of moments in the player), and with a strip of stills (`KeyMoments.tsx`) on the clip pages and the release page; name them only by what is really on screen or in the sound.

### Night Sections
Square edges, hairline rows, no boxes, no pills. TikTok shows one lead clip with three beside it; the screening room runs the full width of the window; platform links are large names in running text.

### Inner Pages
`PageShell.tsx` gives every page the home menu and footer; `src/pages/pages.css` holds the look, scoped to `.ss-page.pg`. Day tone (white walls) for services, events, press kit and policies; night tone for films, photographs, the release and the two short pages. The title's first line is 600, its second 300, both wide. Landscape lead photos run the full window under the title; portrait ones bleed off the right edge beside it. Each service page has one "Hear it" band (`HearIt.tsx`): a real clip with sound whose picture lights the room. Every booking page ends in `BookBand.tsx`, where the date picked opens the form already filled in.

## Do's and Don'ts

### Do:
- **Do** set every title in Mona Sans at 125% width with -0.035em tracking. The `font` shorthand resets width, so set `font-stretch` after it.
- **Do** present facts as object labels: bold term, plain value, gold rule on top, hairlines between.
- **Do** use Deep Gold (#8a6240) for text links on white or stone, and Brand Gold (#C6A07A) only for rules, fills and underlines.
- **Do** contain the hero photograph on the stone stage, with a caption and photographer credit beside every photograph.
- **Do** alternate wall and stone grounds to separate sections.
- **Do** keep photographs, frames and cards square; keep buttons at 2px.

### Don't:
- **Don't** place a small label, kicker or tracked-caps line above a heading.
- **Don't** set labels or navigation in uppercase or with letter-spacing.
- **Don't** add shadows to cards or frames; the release cover is the only hung object.
- **Don't** lead with wedding photography; rooms played and the music are the imagery.
- **Don't** apply this system outside the home page wrapper until that page is intentionally moved into it.

### Drop-downs and calendar
`Pick.tsx` (`PickList`, `PickDate`, `PickTime`) replaces the browser's own menus on computers: gold highlight, check mark on the choice, dark on dark forms and white on white ones. Phones and tablets keep their own pickers. Never add a bare `<select>` or date input.

## Hear your night and the New York sky

- **Hear your night** (`HearYourNight.tsx`, `night.css`, `data/nights.ts`): a wedding, company event or private party played in order. Two video elements take turns. The sounds cross over 1.6 seconds; halfway, on one frame, the picture, name, clock, wave and card all change together, and only once the next clip has a picture to show, a clock runs through the evening, and the section background is the sky at that time, always dark enough for light text. Every part sits under its own stretch of the sound wave, with who plays, a starting price and an include box. The kept parts go into the booking form. The caption always says the clips are not from weddings.
- **New York sky** (`lib/newYorkSky.ts`): the home film and walls take the light of the hour in New York, worked out from the sun's position. Walls stay light at every hour. Add `?sky=21:00` to check a time.
- Keep the font family in a variable when `font-stretch` follows: written out, the build folds the width into the shorthand and the browser drops the whole rule.

## Speed, notices and small instruments

- **First paint comes first.** Styles, then the opening picture, then code. The saved page only lays out what is near the screen (`#root[data-saved]`), scripts are asked for after the stylesheet, and the booking form's code comes last. Fonts are our own files in `public/fonts/`. Never add a stylesheet, font or script from another company to the first screen.
- **Client quotes.** One quote fades out, then the next fades in with its photo label. The letters never move, are never typed out, and nothing on the page shifts. They can be stopped, they wait under a resting pointer, and with reduced motion they only change when asked.
- **Photo label.** Event, who is playing, place and date, credit, rights, then "About this photo" and "License this photo". No licence link on a photo we don't hold the rights to, and no guessed credit.
- **The notice.** Right-clicking a photo or video opens a black-on-white public notice: ruled, wide heavy title, facts in rows. No seal, eagle or agency name. Links, text and form fields keep the normal menu.
- **The handle.** A message box shows a full-width "Drag down for more room" handle under it. Drag, tap or arrow keys; the box also grows with the text.
- **The shades.** Beside the New York time (`home/NewYorkNow.tsx`): a pair of sunglasses with New York's sky in the lenses. The frame is clear crystal (`public/shades-crystal.webp`), light-traced from a 3D model of the shades so the page shows through it; its holes match the `LENS` path in both files, so change them together. The sun crosses them from sunrise to sunset, the moon has tonight's real shape, windows light up after dark, and temperature, cloud, rain and snow are Central Park's latest reading (`api/weather.ts`, National Weather Service, kept ten minutes, nothing about the visitor sent). No reading, no number. Pressing them plays 24 hours of light over the whole page in 14 seconds. The only other place is the shades rail.

### The phone (up to 819px)

- **The dock.** Menu, the page as a wave, and Book sit under the thumb once the opening screen has passed. Gold is what has been read; sliding along it travels and names each section. The top bar steps aside. It hides at the booking form, while typing and while the mini player is out.
- **Swipe, don't stack.** Rows of like things (parts of a night, portraits, key moments) are swiped, with the next one always peeking in. Long text and long lists open on request.
- **The shades rail** (`components/ShadesRail.tsx`). The scroll bar for a swiped row: a pair of clear crystal shades on a line, with the picture in view in the lenses and the next one sliding in as you drag. The name in view and a button to the next sit under it. It hides when the whole row fits.
- **Covers.** A video always has its cover picture behind it until it is really moving. Phones draw nothing for a video that has not played.

### Sound as the instrument

- **Volume meter.** The sound button is four live bars (low notes to high), which open a stepped fader lit by the music. One volume for every player. iPhones don't let a page set volume, so there the button only mutes.
- **The wave as scroll bar.** Under key moments, the gold stretch is the part of the film in view, so it widens over long scenes and narrows over quick ones.
- **Mixed soundtracks are labelled.** If a clip's sound isn't all from the night, `sound` in `data/media.ts` says what it is and every record shows it.

## The calendar

One calendar everywhere, phones included (`src/components/Pick.tsx`, `pick.css`). Three ways to a date, all in view:

- **Type it.** With the field focused, plain words move the calendar as they are typed: "second Saturday in June", "in 8 weeks", "New Year's Eve 2028" (`src/lib/dateWords.ts`). Enter accepts only a real, bookable day.
- **Slide it.** Every bookable month is one bar, as tall as New York's sunset is late. The years read as waves.
- **Open the title.** Year buttons over twelve months.

Under the days, one evening from 4 PM to midnight in its real light, with the sunset time. Holidays get a dot. The calendar never says a date is free: only a reply from us does. Always six rows, so nothing jumps. No `tabular-nums` (slashed zeros).
