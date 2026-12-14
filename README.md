# Golden Hour Angler

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200?ref=kk8gvjx9)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/bigD90girth/golden-hour-angler/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200?ref=kk8gvjx9)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/bigD90girth/golden-hour-angler/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200?ref=kk8gvjx9)

A mountain lake at golden hour, a wooden dock, and one decision that
runs the whole game: how deep do you fish? The water is split into five
bands — Shallows, Reedbed, Thermocline, Deep, Abyss — and you can see
the silhouettes swimming in each one before you cast. Set the depth
dial, throw the lure into that band, and whatever lives down there is
what you get. Shallow fish are small and friendly. Abyss fish are
neither.

## The depth dial

Before every cast you pick a band with the dial on the right (W/S,
mouse wheel, or click it). The lure sinks to exactly that depth and
waits there, so a cast into empty water is a cast wasted — read the
silhouettes first. Deeper bands hold rarer, heavier species across a
24-fish collection journal, but they fight much harder, and the Golden
Koi cruising the Reedbed in plain sight is worth more than a day of
minnows if you can actually land it.

## The fight

When something bites you get about a second to click and hook it. Then
it's hold-to-reel against a tension meter: reeling pulls the fish in
and tires it out, but tension climbs, and when the fish runs or dives
it climbs fast. Strong fish also breach — they throw themselves clean
out of the water and hang on the line for a second, spray everywhere.
Reeling through a breach is how lines snap, so ease off and let it
crash back in. Let go to bleed tension off, knowing the fish takes
line back while you do. Keep the needle past the red snap marker for
more than a moment and the line breaks. Land it and you get the
species, the weight, a star rating, and coins. While it fights, the
panel at the bottom shows what the catch is worth if you land it.

## The day

The sun sets while you fish — golden hour to dusk to lantern night,
when the deep bands wake up and rare fish bite more willingly. Coins
from catches buy four upgrade tracks (rod, line, lures, boat and
lantern, five levels each), quests on the shop board pay bonuses, and
the journal fills in with silhouettes turning into fish. Progress is
kept between visits. Three of the 24 species are legendary, and all
three glow.

## How it looks

Everything is painted on canvas at runtime — no image files. Each fish is
drawn from its species colours with a dark back fading to a pale belly,
overlapping scale rows, rayed translucent fins and a gill plate, so a
Golden Koi reads as a koi and not a lemon with a tail. The five depth bands
each carry their own colour, cyan in the shallows down to violet in the
abyss, and the dial on the right wears the same colours. Mountains are
faceted, the dock planks have grain and nails, and the shallows have a
caustic shimmer when the sun is up.

## Controls

- W/S, arrow keys, mouse wheel, or click the dial: choose depth band
- Hold Space or mouse/touch, release: charge and cast
- Click / Space on the bite: hook it
- Hold to reel, release to ease tension
- J journal, B shop, H help, M mute, Esc closes panels

## Running it

No build step, no dependencies, nothing fetched from the network.
Everything is drawn on canvas and every sound is synthesized:

```
node serve.ts
```

Then open http://localhost:8080. Or just open `game/index.html` in a
desktop browser. The `?shot=cover|journal|abyss|shop&seed=7` URLs
stage the seeded demo states used for the screenshots.
