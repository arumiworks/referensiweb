# Design

One family for the whole app: a friendly paper world for pupils of SD/MI and SMP/MTs, on a 65 to 86 inch, 16 by 9 touch panel (PID). The screens are made with shadcn/ui, shadcn studio Pro and Hugeicons. Pictures, characters, animation and 3D follow [visuals/MASTER.md](visuals/MASTER.md). Words follow the `write-indonesian` skill, and every screen passes the `simplify-screen` skill.

## 1. The screen

- **Design at 1920 by 1080.** Nothing that a class needs is cut off or hidden below the edge. A smaller screen still opens and works, nobody designs for it.
- **Light theme only. No sound that the app needs. No pupil data.**
- **Two readers.** The class reads from 6 to 8 metres, the pupil or teacher at the panel from 50 cm. Each text has one of them in mind.
- **Hands reach the lower half.** What a pupil touches during a game stands in the lower half of the screen. Exit, restart, pause and full screen are always at the bottom edge, in the same place.

## 2. Tokens

They live in `web/styles.css`. The names are shadcn's, so its components pick them up. No other colour, font or corner in a component.

| Token                                           | Value                                             | Use                                                |
| ----------------------------------------------- | ------------------------------------------------- | -------------------------------------------------- |
| `background`                                    | #FFF7EA                                           | The page, cream paper                              |
| `foreground`                                    | #2B1D1A                                           | Text, warm ink                                     |
| `card`, `popover`, `secondary`                  | #FFFFFF                                           | Cards, sheets, quiet buttons                       |
| `muted`                                         | #FBEFDC                                           | A calm area on the page                            |
| `muted-foreground`                              | #6B564E                                           | Second text, 6.4 to 1 on cream                     |
| `border`                                        | #E6D8C3                                           | Edge of a card, and its lower edge                 |
| `input`                                         | #94806C                                           | Edge of something you can touch, 3.5 to 1 on cream |
| `primary`, `primary-foreground`, `primary-edge` | #1F63D6, #FFFFFF, #174AA3                         | The one action of a view, a picked choice          |
| `accent`                                        | #FFEFC2                                           | A hint, a marked word                              |
| `ring`                                          | #1F63D6                                           | Keyboard focus, 4 px                               |
| `right`, `right-edge`                           | #1B7F3B, #12592A                                  | The right answer                                   |
| `wrong`, `wrong-soft`, `wrong-ink`              | #C62F3B, #FFE9EA, #A8232E                         | A wrong answer                                     |
| `team-1` to `team-4`                            | #6929C4, #BA4E00, #007D79, #D02670                | Only for a team, always with its shape and name    |
| `tint-jelajah` to `tint-susun`, and `-ink`      | see MASTER.md, section 4                          | The ground of a game picture, and icons on it      |
| `radius`                                        | 24 px card and button, 20 px tile, 28 px big card | A full circle only for round things                |

Do not name a Tailwind colour plain `right` or `left` in a class that starts with `bg-`: `bg-right` already means a background position. Use `bg-correct` and `bg-error` as today, with the values above.

## 3. Type

|         | Font                     | Where                                                  |
| ------- | ------------------------ | ------------------------------------------------------ |
| Display | **Baloo 2**, 700 and 800 | Titles, names of games, buttons, scores, class numbers |
| Text    | **Nunito**, 600 and 700  | Questions, answers, explanations, labels               |

Both are open fonts under the SIL Open Font License 1.1 and come from Fontsource (`@fontsource-variable/baloo-2`, `@fontsource-variable/nunito`). In Nunito a small l has a tail, so pupils can tell l, I and 1 apart. Baloo 2 does not show that difference, so never set a question or an answer in it. Neither has arrows or Arabic letters: arrows are icons, Arabic falls back to the system font (`system-ui`).

| Text, at 1920 by 1080                    | Size        | On the board, in `em` |
| ---------------------------------------- | ----------- | --------------------- |
| Question, whole class                    | 58 px       | 2.45                  |
| Question, whole class, over 45 letters   | 46 px       | 1.95                  |
| Answer, whole class                      | 44 px       | 1.85                  |
| Question, two teams                      | 46 px       | 1.95                  |
| Answer, two teams                        | 42 px       | 1.75                  |
| Long answer (over 18 letters), two teams | 34 px       | 1.45                  |
| Question, three teams                    | 36 px       | 1.5                   |
| Answer, three teams                      | 34 px       | 1.45                  |
| Question and answer, four teams          | 28 px       | 1.15                  |
| Page title                               | 52 px       |                       |
| Title of a card, name of a game          | 30 to 34 px |                       |
| Text for the teacher at the panel        | 28 to 30 px |                       |
| Smallest text anywhere                   | 20 px       |                       |

A text goes down one step when it does not fit, never two. Titles are plain phrases without a full stop.

## 4. Things you touch

- **Size.** An answer is at least 120 px high, 88 px with three or four teams. A tile to choose a game is at least 250 px high. Any other button is at least 64 by 64 px. At least 16 px between two things you touch.
- **Every finger counts.** On the board use `Press` or `usePress` from `web/play/press.tsx`, never `onClick`. A browser makes a click only from a tap with one finger, so a second team would lose its answer. `.play` has `touch-action: none`, because two fingers are two pupils and never a pinch.
- **No hidden moves.** Nothing depends on hovering, a long press, a double tap, a swipe or a right click. Dragging always has a tap alternative: touch the card, then touch the place.
- **No native `select`, no small menu.** A choice is a row or a grid of buttons. More than twelve choices get pages with Sebelumnya and Berikutnya.

**The button.** Round corners (24 px), a solid lower edge of 8 px in a darker tone. Pressed: it moves down 6 px and the edge shrinks to 2 px, at once, without waiting for an animation. Label in Baloo 2, icon 40 px before the label.

| Look   | Fill, edge, text                                                                        | Use                                   |
| ------ | --------------------------------------------------------------------------------------- | ------------------------------------- |
| Main   | `primary`, `primary-edge`, white                                                        | One in a view: Mainkan, Mulai, Lanjut |
| Quiet  | white with a 3 px `input` border, `border` edge, ink                                    | Everything else                       |
| Answer | As quiet, text in Nunito 700, at the left when it has a letter mark, else in the middle | Answers                               |
| Right  | `right`, `right-edge`, white, tick icon                                                 | After an answer                       |
| Wrong  | `wrong-soft` with a 3 px `wrong` border, `wrong` edge, `wrong-ink`, cross icon          | After an answer                       |
| Dim    | As quiet at 45 percent                                                                  | The other answers after an answer     |

## 5. Feedback

1. The pressed button moves down at once.
2. Right: green with a tick, and the scene moves (rope, sack, lantern). Three to six confetti pieces in our four shapes, not for teenagers.
3. Wrong: the chosen one turns red with a cross, the right one turns green at the same time, the others go dim. One short line says why, when the content has a reason.
4. **Nothing jumps.** The place for the line is there from the start. No button moves when an answer appears.
5. The right answer stays 0.9 seconds, a wrong one 2.2 seconds.
6. A score changes in one step. It never runs through other numbers.
7. No countdown by default. Speed must not decide who learns. Nobody is shown as a loser: the result says what was reached, then what to discuss again.

## 6. One frame for every game

`PlayShell` owns the title, teams, controls and result. An engine draws only the board.

1. **Start:** the picture of the game, what it is, the learning goal, three steps with a number, the number of teams, one button Mulai.
2. **Play:** title and progress on top, the scene, the questions, the controls at the bottom edge.
3. **Result:** who reached what, then what to discuss again.

Teams: two teams each have one half, three or four each have a column. The scene takes 42 percent of the height with two teams, 32 percent with three, and 28 percent with four, so the longest question stays on the board. A team is a colour, a shape and a name together. Every team answers its own question, so nobody waits.

Everything inside `.play` is in `em`. One rule on `.play` scales it. shadcn components use `rem`, so on the board use our own `Press` buttons, not shadcn's.

## 7. Pictures on a screen

- **Game picture:** `GAME_ART[gameKeyOf(mode, ifp)]` from `web/lib/game-art.ts`. Whole, 4 by 3, never cut, on the tint of its kind, so an uneven shape does not show.
- **No picture yet:** the icon of the game in a cream circle with a soft shadow, on the same tint. A laboratory and a board tool show their drawing from `lab-art.tsx` in that circle.
- **Cover of an IFP:** the delivered cover, else the still of its first model, else three slips of cream paper with words from its own content, each turned by a few degrees, on one of the five tints (picked from the id, so it stays the same).
- **Real pictures** (terms, models, clips, older covers) lie in a cream frame of 10 px with round corners, like a photo on the page.
- A picture is never under text and never the only way to know something.

## 8. Components

| Need                                                                     | Take                                                                                      |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Side rail, card grid, pages, search, sheet, tiles, topics, messages      | `web/components/blocks/`, made from shadcn studio Pro and changed to our tokens and sizes |
| Small parts: `Button`, `Sheet`, `ToggleGroup`, `RadioGroup`, `Accordion` | `web/components/ui/`, in the way of shadcn/ui                                             |
| Everything on the board                                                  | Our own, `web/play/`                                                                      |
| Icons                                                                    | `web/components/icon.tsx`, the only file that imports Hugeicons                           |

- Add a component only when a screen uses it: first from shadcn/ui, or from a shadcn studio Pro file that the owner gives. Take out its hover effects, tooltips and demo text.
- Give every built-in English label an Indonesian one.
- Solid rounded icons on the board and on main buttons, stroke rounded (width 2) elsewhere. An icon never stands alone without a label, except the arrow beside a page number.

## 9. Less on the page

One filled button in a view. No box in a box. No number that nobody acts on. No text that repeats another. A page for a class fits one screen without scrolling. Long texts for the teacher (goals, outcomes, guide) open in a sheet from the right.

## 10. Before you call it done

- [ ] 1920 by 1080, longest question, four teams: nothing cut, nothing on top of something else.
- [ ] Read from six steps away: question, answers and score.
- [ ] Two fingers at once on two halves both count.
- [ ] With motion paused the game still works and still makes sense.
- [ ] With a keyboard: reachable, visible focus, Enter and Space work.
- [ ] Colour is never the only sign.
- [ ] Works without any delivered picture.
