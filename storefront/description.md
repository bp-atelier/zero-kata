# Zero Kata

**Tic-Tac-Toe, rebuilt as a customizable 3D tabletop arcade.**

Everyone knows the 3×3 grid scribbled on the back of a notebook. Usually digital versions are flat, quiet, and boring after two rounds. **Zero Kata** gives the classic X-and-O duel real depth: orbitable 3D boards, animated dividers, custom pieces, dramatic win finishers, and procedural Web Audio—all packed into an offline-first PWA.

## Why It Hits Different

Drop a neon X onto a rippling ocean board and watch sparks fly with a subtle camera shake. Line up three in a row and a **Laser Beam**, **Firewall**, **Ice Wall**, **Earth Split**, or **Tornado** tears across the winning line before the trophy card pops up. Every board surface, divider, and backdrop is generated procedurally in real time—no bulky texture downloads, no waiting screens, just instant 3D play.

## What's Inside

- **Three Grid Sizes:** Play classic **3×3** (3 in a row), extended **4×4** (4 in a row), or **5×5** Arena mode (choose **4** or **5** in a row).
- **7 Board Surfaces:** Switch between Matte Slate, Walnut Wood, Frosted Glass, Ripple Water (animated waves), Drought Land (cracked clay), Floating Sky (bobbing cloud slab), and Moss & Leaf.
- **7 Atmospheric Backdrops:** Dark Minimal, Golden Glow, Tron Grid, Mist Cloud, Rainbow Cycle, Dance Floor, and Gothic Purple—each wired to its own procedural ambient music loop.
- **6 Animated Dividers:** Minimal Line, Neon Bar, scrolling Road Divider, caution Police Tape, braided Temple Ropes, and animated Marching Ants.
- **10 Piece Shapes & 5 Materials:** Pick from X, O, Checker, Pawn, Rook, Crown, Star, Flame, Skull, or Heart—finished in Solid Matte, Neon Glow, Molten Flame, Mossy Stone, or Disco Metal with any preset or custom hex color.
- **7 Placement FX & 5 Win Finishers:** Trigger Sparks, Electric arcs, Lava pools, Quake shakes, Lightning bolts, or Rain on every drop—and close out rounds with Firewall, Ice Wall, Earth Split, Laser Beam, or Tornado.
- **Pass-and-Play or AI Bot:** Challenge a friend locally or switch Player 2 to **AI Bot** with **Easy**, **Medium**, and **Hard** difficulties (exact minimax on 3×3; alpha-beta heuristic on 4×4 and 5×5).
- **Series Play & Safe Undo:** Cycle **Best-of-1, 3, 5, 7, or Endless (`Bo∞`)** straight from the top scoreboard. Undo works cleanly mid-round and locks automatically once a round finishes so scores never drift.

### Little Details You'll Notice

- **Conflict Detection:** Pick the same piece shape and near-identical color as your opponent and the drawer gently warns you before you lose track of who is who.
- **Backdrop-Reactive BGM:** Changing the backdrop swaps the synthesized background music mood automatically—with independent **BGM** and **SFX** toggles in the sound popover.
- **Auto-Saved Setup:** Your board look, player customizations, series target, scores, and audio preferences stick around in local storage.
- **Full 3D Camera:** Drag to orbit around the board, pinch or scroll to zoom, and feel a crisp camera shake on Quake, Lightning, and winning moves.

## Zero-Friction Trust

- **100% Offline-Ready:** Service worker caches the entire app—play on flights, subways, or spotty data.
- **No Accounts, No Ads, No Tracking:** Everything runs locally in your browser with zero sign-ups.
- **Lightweight Procedural Engine:** Graphics and audio are synthesized on the fly—no giant external media packs.
- **Installable PWA:** Add Zero Kata to your home screen for full-screen standalone play.

## Made For Moments Like This

- **Quick chai-break rematches:** Best-of-3 on a 3×3 Tron Grid with Laser Beam finishers settles debates fast.
- **Long commutes with zero signal:** Switch Player 2 to Hard AI on a 4×4 or 5×5 board and test your pattern reading.
- **Kids & friends passing one phone:** Let everyone pick their own piece shape (Crown vs Skull, Flame vs Heart), custom color, and wild win animation.

## Screenshots

![Zero Kata 3D board mid-match with glowing neon X and O pieces](./01-hero.png)

![Playing a custom match with animated effects and live scoreboard](./02-core-flow.png)

![Board Setup modal switching between grids, surfaces, backdrops, and dividers](./03-standout-feature.png)

![Player customization drawer with piece shapes, materials, FX, and AI Bot controls](./04-theme-or-customization.png)

![Victory overlay celebrating a finished round with Next Round and Rematch actions](./05-payoff.png)
