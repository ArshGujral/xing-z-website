---
name: Xing-Z
description: Cooler motors and pumps, tested before dispatch.
colors:
  night-pine: "#050a0a"
  night-pine-raised: "#080f0f"
  night-pine-deep: "#030707"
  pine-panel: "#122422"
  current-teal: "#229784"
  current-teal-soft: "#66a99e"
  current-teal-hi: "#a0d5cd"
  spark-white: "#ffffff"
  mint-paper: "#f3fbfa"
  mint-paper-raised: "#e6f5f3"
  mint-paper-deep: "#def0ed"
  mint-panel: "#feffff"
  deep-teal: "#1a7a6b"
  deep-teal-hi: "#145f53"
  pine-ink: "#0a1f1c"
  whatsapp-green: "#25d366"
typography:
  display:
    fontFamily: "Helvetica Now Text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Helvetica Now Text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "clamp(1.65rem, 4vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Helvetica Now Text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "Helvetica Now Text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Helvetica Now Text, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    letterSpacing: "0.18em"
  tagline:
    fontFamily: "Lato, Helvetica Now Text, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.9
    letterSpacing: "0.26em"
rounded:
  md: "8px"
  segment: "10px"
  lg: "12px"
  rail: "14px"
  xl: "16px"
  card: "16px"
  button: "16px"
  panel: "24px"
  pill: "9999px"
spacing:
  gutter-phone: "20px"
  gutter-tablet: "48px"
  gutter-desktop: "64px"
  section-phone: "96px"
  section-desktop: "112px"
components:
  button-primary:
    backgroundColor: "{colors.spark-white}"
    textColor: "{colors.night-pine}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
    typography: "{typography.title}"
  button-glass:
    textColor: "{colors.spark-white}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
  nav-bar:
    rounded: "{rounded.xl}"
    height: "64px"
  nav-rail:
    rounded: "{rounded.rail}"
    height: "40px"
  card:
    rounded: "{rounded.card}"
    padding: "24px"
  chip-option:
    rounded: "{rounded.button}"
    padding: "6px 14px"
---

# Design System: Xing-Z

## Overview

**Creative North Star: "Teal & Current"**

The site is one electric teal moving through the dark. It is the teal of the Xing-Z pump and of the painted motor shafts, carried into the logo, the accents and the slow glowing filaments behind the hero. Everything else stays out of the way, so the interface reads sleek, modern and minimal: one quiet sans-serif, flat near-black grounds, and teal used as light rather than as decoration.

The products are the heroes. Real photos of black housings stand on the page at their true relative sizes, as large as the screen allows, with nothing competing beside them.

Panels and controls are glass and brushed metal. Panels float as liquid glass, with a bright top-and-bottom edge and a faint blur, so the backdrop shows through. The logo starts large in the hero and glides into a glass bar that stays at the top of the screen. A light theme carries the same system on pale mint, with a deeper teal for contrast and the teal logo.

**Key Characteristics:**
- Near-black stage (dark) or pale mint (light), never a mid-tone ground.
- Teal is the only accent.
- Real product photos, as large as the screen allows.
- One typeface for everything except the tagline.
- Glass for floating chrome, brushed metal for the header's controls, one solid button for the primary action.
- Motion is purposeful: the drifting filaments, the docking logo, the range row, the exploding motor.

## Colors

A two-theme palette of pine ink and teal: near-black ground with glowing teal in the dark, pale mint with a deeper teal in the light. The values live as tokens in `src/index.css` and reach the classes through `tailwind.config.js`.

### Primary
- **Current Teal** (current-teal): the accent in the dark theme. Section labels, icons, active borders and the "We engineer." half of the tagline. Its soft and hi steps carry small text and hover states, where the full teal is too dark to read.
- **Deep Teal** (deep-teal): the same role in the light theme, darkened so small text reaches readable contrast on mint. Deep Teal Hi is for text on a teal tint and for hover.

### Neutral
- **Night Pine** (night-pine): the dark page ground, black with a trace of green. The raised and deep steps set the numbers strip and the footer one tone apart.
- **Pine Panel** (pine-panel): the dark mobile menu.
- **Spark White** (spark-white): the dark theme's text and the fill of the primary button. Secondary text uses it at 60–80%.
- **Mint Paper** (mint-paper) and **Pine Ink** (pine-ink): the light theme's ground and text, with raised, deep and panel steps matching the dark ones.

### Tertiary
- **WhatsApp Green** (whatsapp-green): the floating WhatsApp button only. It is the brand colour of the channel, not of Xing-Z.

### Named Rules
**The One Accent Rule.** Teal is the only accent. No second brand hue; the WhatsApp button is the only other colour on the page. The earlier copper look was removed at the owner's request: don't bring it back. The drawn motor windings are the one exception: the owner wants them copper.

**The Foreground Token Rule.** Text, borders and faint fills use the theme foreground (`--fg`, reached as `white` in the classes) at an alpha, never a fixed white or black, so both themes come from the same classes.

## Typography

**Display Font:** Helvetica Now Text (with the system sans-serif stack)
**Tagline Font:** Lato Bold, for the brand tagline only

**Character:** One neutral grotesque carries everything, set large and slightly tight. Lato appears once, in small spaced capitals under the logo, so the tagline reads as part of the logo lockup.

### Hierarchy
- **Display** (400, 32–56px, 1.08, −0.02em): the hero headline, with its second half at 60% foreground.
- **Headline** (400, 26–44px, 1.08, −0.02em): section headings, using the same split, half full and half muted. Lines are balanced (`text-balance`).
- **Title** (500, 18px): card titles, part names, button labels.
- **Body** (400, 16px, 1.6): running text, at 60–80% foreground, kept to about 36rem.
- **Label** (500, 12–14px, 0.18em, uppercase): the teal label above each section heading.
- **Tagline** (Lato 700, 12px, 0.26em, uppercase): under the hero logo only.

### Named Rules
**The Single Voice Rule.** Helvetica Now Text everywhere; Lato never leaves the tagline.

**The Never-Wait Rule.** Fonts must not hold back the page. They are declared in `src/index.css` with `font-display: swap`, never pulled in with `@import`.

## Layout

Content sits in a centred column of at most 1280px, with side gutters of 20px on phones, 48px on tablets and 64px on desktops. Sections are separated by 96px of space on phones and 112px on desktops, with a faint top border. Grids collapse to one column on phones.

The hero is a full screen high. Its content sits centred below the floating bar, which keeps clear of the iPhone status bar and home indicator.

**The Products-Come-First Rule.** On phones the product photo takes all the height the text can spare, and the product's name and "Get prices on WhatsApp" stay on the same screen. Text gives way before the photo does.

**The Fit-The-Laptop Rule.** A section reached from the nav should fit a 1366×607 laptop screen when it can. Check phones at their real browser heights too (390×664, 360×640): the browser's bars take about 180px that a plain device size hides.

## Elevation & Depth

Depth comes from glass, metal and tone. Surfaces sit flat on the ground. Floating chrome is liquid glass: a near-clear fill, a 4px backdrop blur, a soft inner highlight on the top edge, and a gradient edge that is bright at the top and bottom and fades out at the sides. Once the logo has docked, the nav bar tints to solid and blurs more (16px), with a soft shadow below, so content scrolling under it stays quiet.

### Shadow Vocabulary
- **Docked bar** (soft shadow under the glass bar once the logo has docked): separates the fixed bar from content scrolling underneath.
- **Brushed metal** (an inner highlight, an inner shade and a short drop shadow): seats the header's rail and quote button in the bar.
- **Product floor** (a blurred ellipse plus a drop shadow on each product photo): stands each product on one shared floor line. It is softer in the light theme.

### Named Rules
**The Glass-Not-Shadow Rule.** Anything that floats is glass. Shadows are kept for the docked bar, the metal controls and the product floors.

## Shapes

Gently rounded forms: 16px on cards and every button, 24px on large panels (configurator preview, exploded view, dealer cards), 12px on dropdowns and icon tiles, 14px on the header's rail with 10px segments inside it. Full circles are kept for numbered badges and small tags. Cut-out product photos keep their own silhouettes and stand free of any card.

## Components

### Buttons
- **Shape:** 16px corners (`.btn`), the same size and label style everywhere.
- **Primary** (`.btn-primary`): solid foreground fill with page-coloured text, 12px × 24px, semibold 14px. It is white in the dark and pine ink in the light. One per area: "Get a quote on WhatsApp", "Become a dealer".
- **Glass** (`.btn-glass` with `.liquid-glass`): liquid glass with foreground text, for the secondary action: "See the range", "Discuss OEM supply".
- **Metal** (`.metal-btn`): the header's "Get a quote" only.
- **Hover / Focus:** the primary button lightens to 90%, glass buttons gain a 10% foreground fill, metal brightens. Keyboard focus is one 2px teal ring everywhere.

### Chips
- **Style:** the configurator's options are 16px-cornered chips at 6% foreground. The selected chip is a solid foreground fill with page-coloured text.

### Cards / Containers
- **Corner Style:** 16px; large panels 24px.
- **Background:** foreground at 2%, over the page ground.
- **Shadow Strategy:** none at rest (see Elevation & Depth).
- **Border:** a 1px foreground border at 10%, which turns teal at 50% on hover.
- **Internal Padding:** 20–24px.

### Navigation
- **Style:** a floating liquid-glass bar, 12px from the top (below the status bar on phones), 64px tall (56px on phones) and rounded 16px. The links sit in a recessed brushed-metal rail as small spaced capitals; "Range" opens a glass dropdown of the ranges on hover or keyboard focus.
- **Signature:** a glass lens glides along the rail to the current section, magnifying the labels it passes. The XING-Z logo starts large in the hero and glides into the bar's left slot as you scroll, and back on the way up.
- **Mobile:** the aluminium rates link, a sun/moon theme switch and a hamburger; the menu opens a solid panel below the bar. Escape or a tap outside closes it.

### Range Row (signature)
The ranges stand in a row in depth, tied to the page scroll: the front product sharp and large, its neighbours smaller and out of focus behind it. Products keep their real sizes relative to each other (`SIZE` in `RangeGrid.jsx`). A swipe, the arrows or a name moves the page to the matching range.

### Teal Filaments (signature)
A WebGL field of glowing teal threads that fold and drift, and brighten near the pointer. It is the hero's backdrop and the dealer section's, so the page opens and closes on the same scene. In the light theme the threads turn a deeper teal. A centred hush keeps text readable over it.

### Exploded Motor (signature)
The H Frame motor shown in photographed outer parts and drawn inner parts, which separate when scrolled into view. Numbered teal badges are tied to a parts list with photo thumbnails. The drawn winding is copper-coloured, at the owner's request.

### Share Card
`public/share.jpg` (1200×630) is the picture WhatsApp shows with a shared link: the teal logo, "Cooler motors & pumps, tested before dispatch." and five real product photos on mint. Light on purpose, because black motors vanish on a dark card at that size.

## Do's and Don'ts

### Do:
- **Do** keep teal as the only accent, Current Teal in dark and Deep Teal in light.
- **Do** build colours from the theme tokens (`--fg`, `--page`, `--accent`) so both themes follow.
- **Do** give product photos the most room on the screen, on phones above all.
- **Do** float chrome as liquid glass, with its bright top and bottom edge.
- **Do** keep one solid button as the primary action and route it to WhatsApp.
- **Do** use the teal logo in light mode and the white logo in dark mode.

### Don't:
- **Don't** bring copper back as an accent, a logo or a backdrop, and don't take it off the drawn windings.
- **Don't** add a second typeface beyond Helvetica Now Text and the Lato tagline.
- **Don't** add shadows to cards or panels at rest.
- **Don't** introduce a second accent hue; WhatsApp green stays on the WhatsApp button.
- **Don't** show unconfirmed claims, numbers or quotes in decorative type (see PRODUCT.md).
