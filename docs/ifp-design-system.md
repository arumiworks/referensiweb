# IFP design system

How every media on the board looks and behaves. It adapts Carbon (see `DESIGN.md`) for a 65 to 86 inch touch panel that a whole class looks at.

## What we saw on the reference sites

Seen on 25 and 26 December 2026 from the public pages. The games themselves were not played.

| Observation | What we do |
|---|---|
| A sign-in window covers the page, and most games are locked | No account, no locked media |
| Cards show covers in many styles, some with cut-off buttons | The card shows a piece of the real content in one frame |
| Many listings do not say how a game is played | Every way to play has a name, a sentence and three steps |
| Listings rarely mention the curriculum | Goals and outcomes are on the page and before the game starts |
| The same quiz appears many times under other names | One topic pack, several ways to play |

## One frame

Every game, lab and tool runs in `PlayShell`, in the same order:

1. **Start:** what it is, the learning goal, three steps, the number of teams, one button.
2. **Play:** the board fills the screen. Title and progress on top, controls at the bottom edge.
3. **Result:** who won or what was finished, then what to discuss again.

Exit, restart, pause motion and full screen are always at the bottom, in the same place, because children and seated players cannot reach the top.

## Rules for the board

The background and type size follow the age band, and every illustration follows [visuals/MASTER.md](../visuals/MASTER.md).

- **Size.** Everything inside `.play` is in `em`. One rule on `.play` scales it from a phone to a large panel. Never use fixed pixels for text on the board.
- **Touch.** Answers use `.key`, at least 3.6em high. Nothing depends on hovering, a long press or a double tap. Dragging always has a tap alternative.
- **Pictures in questions.** The picture is the largest thing in the question. On a wide team board it stands beside the answers, or the answers take one row (`.pad-side` and `.pad-row` in `styles.css`).
- **Teams.** Two teams can touch at once, each on its own part. A team is a colour, a shape and a name together.
- **Colour.** The frame is black, white and grey. Blue is an action, green is right, red is wrong. The teams are purple, orange, teal and magenta, so no team looks like an answer. Team colours and the colours of real things (water, a pH scale) are allowed on the board only.
- **Answers.** The right answer turns green with a tick. A wrong one gets a red edge, a cross and a line through the text. The right answer is always shown, and long enough to read.
- **Time.** No countdown by default. Speed must not decide who learns.
- **Motion.** Movement explains something: a rope that moves, a drop that sinks. With motion paused, every game still works.
- **Labs.** Left the picture, right one mission, the sliders and the numbers. A mission is checked with a button, and the reason follows.
- **Sound.** No voice. Two media can play a plain tone, and both work without it.
- **Words.** Short, spoken Indonesian. See the `write-indonesian` skill.

## Before you call it done

- Readable from the back of the room, at 1920 by 1080.
- Works at 390 pixels wide, because teachers prepare on a phone.
- Works with a keyboard and with motion paused.
- Colour is never the only sign.
