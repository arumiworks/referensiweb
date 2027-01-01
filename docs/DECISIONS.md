# Decisions

Only what holds now. When a decision is replaced, delete the old line, git keeps it. Only the owner's own word adds or changes a line under "Owner".

## Owner

| Date | Decision | Replaces |
|---|---|---|
| 2 Jan 2027 | The look of Pusat IFP is inspired by classroom game pictures that suit school children: cut-out figures on pale grounds, one clear action. Our own version is the paper look in `visuals/MASTER.md`. Adapted, never the same as the example | Semi-realistic 3D for every visual (31 Dec) |
| 2 Jan 2027 | Every game has its own picture, made by a visual agent. Visual agents also make GLB models, so that an IFP looks more real | |
| 2 Jan 2027 | The first 12 covers are made again in the paper look. Each old one stays on the site until its new one is installed | |
| 2 Jan 2027 | shadcn studio Pro for the interface and Hugeicons Pro for the icons | Carbon (26 Dec), free icons only |
| 2 Jan 2027 | The owner looks after the repository itself: access, protection, merging, secrets | Green pull requests may be merged automatically (26 Dec) |
| 2 Jan 2027 | Frontend work has no bundle-size, animation-weight or hardware-cost limit. The users are on high-end machines | The panel may have a modest chip (audit of 31 Dec) |
| 2 Jan 2027 | When an IFP play page is open, the layout stays 16 by 9. It is not forced into a responsive phone layout | |
| 2 Jan 2027 | Cloud agents may fully install Blender MCP and other 3D tools and libraries, including for the web app | |
| 2 Jan 2027 | Anatomy models may use BodyParts3D meshes from human-atlas, with the CC BY 4.0 attribution kept | |
| 31 Dec 2026 | Made for the 16 by 9 panel and for touch. A phone layout is no goal | |
| 31 Dec 2026 | Extra visuals have their own folder, `visuals/`. Some agents make them from written briefs, another agent installs them, and the files are kept in this repo | |
| 31 Dec 2026 | Bayam is green spinach for sayur bening. A pura meru has seven roof tiers. Congklak starts with seven shells in each small hole. Tifa is from Maluku, and the scene of `term-tifa` stays as written | |
| 27 Dec 2026 | No preview or staging site. Straight to production | |
| 26 Dec 2026 | Visuals fit the age of the pupils. One master design is mandatory for every agent: `visuals/MASTER.md`. Heavy 3D libraries are allowed | |
| 25 Dec 2026 | Our own media for SD/MI and SMP/MTs, linked to the curriculum (CP, TP, ATP). Media without a link are welcome too | |
| 25 Dec 2026 | Hono, React with full animation, Cloudflare Workers, D1, GitHub CI/CD, pnpm, newest stable versions. Light theme only. MIT licence. Agents work in English, the interface is in Indonesian. No voice for now | |

## Made by agents, open to change with a reason

| Decision | Reason |
|---|---|
| Two looks: paper for the signs and the world of the app, real for the thing itself | A game picture must be read in a second, a lesson picture must be true to life |
| Other existing pictures stay until the owner asks for new ones. A real picture lies in a cream frame | Both looks fit on one screen, and nothing that works is thrown away |
| The Hugeicons Pro icons come from the secret `HUGEICONS_PRO`, not from files in the repo. Free icons of the same names fill every gap | Their licence lets the finished app show them, and keeps the files out of a project with an open licence. Ours is MIT |
| Baloo 2 and Nunito, both under the SIL Open Font License | Friendly, clear at a distance, free to ship |
| Blue is an action, green is right, red is wrong. Four team colours, each with a shape and a name | Colour is never the only sign |
| Topic packs, not single games. Ways to play come from the content | One checked file gives many games |
| Delivered visuals live in `visuals/out/` and ship with the app. Above about 200 MB they move to Backblaze B2 | No extra service as long as the folder is small |
| Age decides the look, in three bands from the grades (`shared/age.ts`) | A child of 6 and a teenager never get the same picture |
| The cast: Bima, Zahra, Togar, Nona for the teams, Ning and Bu Sri shared with Pusat Modul | One family in both apps |
