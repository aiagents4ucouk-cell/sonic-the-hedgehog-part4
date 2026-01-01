# Sonic-like 2D Platformer

A complete browser-based 2D platformer game inspired by Sonic the Hedgehog, built with Phaser 3, Vite, and TypeScript.

## Features

- **Sonic-like physics**: Acceleration, friction, air control, skidding, variable jump height
- **Player mechanics**: Coyote time, jump buffer, invincibility frames
- **Rings system**: Collect rings, scatter on damage
- **Enemies**: Patrolling enemies that damage the player
- **Springs**: Vertical and diagonal launch pads
- **Goal**: Reach the finish to complete the level
- **UI**: Ring counter, timer, debug mode, level complete overlay
- **Polish**: Sound effects, screen shake, parallax background, pause system

## Controls

- **Arrow Keys / WASD**: Move left/right
- **Up / Space / W**: Jump (hold for higher jump)
- **P**: Pause/Unpause
- **D**: Toggle debug mode (shows velocity, grounded state, etc.)
- **R**: Restart level (when level complete overlay is shown)

## Setup

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The game will open in your browser at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Deployment

### GitHub Pages

1. Build the project:
```bash
npm run build
```

2. In your repository settings, go to Pages
3. Set source to `gh-pages` branch or `main` branch `/dist` folder
4. Alternatively, push the `dist` folder to a `gh-pages` branch:
```bash
npm run build
cd dist
git init
git add -A
git commit -m "Deploy game"
git push -f git@github.com:username/repo.git main:gh-pages
```

5. Update `vite.config.ts` base path if needed:
```typescript
export default defineConfig({
  base: '/repo-name/', // Change to your repo name
  // ...
});
```

### Netlify

1. Build the project:
```bash
npm run build
```

2. Drag and drop the `dist` folder to [Netlify Drop](https://app.netlify.com/drop)

Or connect your repository and set:
- **Build command**: `npm run build`
- **Publish directory**: `dist`

### Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. From project root:
```bash
npm run build
vercel
```

Or connect your repository in Vercel dashboard and configure:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## Project Structure

```
├── src/
│   ├── entities/       # Game entities (Player, Ring, Enemy, Spring, Goal)
│   ├── scenes/         # Phaser scenes (Boot, Level1)
│   ├── ui/             # UI components (HUD, GameOverOverlay)
│   ├── utils/          # Utilities (SoundManager)
│   └── main.ts         # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Technical Details

- **Physics**: Phaser Arcade Physics with custom horizontal movement
- **Graphics**: All graphics are procedurally generated (no external assets)
- **Performance**: Delta clamping for unfocused tabs, object pooling for scattered rings
- **TypeScript**: Strict mode enabled, no `any` types
- **Responsive**: Scales to fit screen using Phaser Scale.FIT

## License

Free to use and modify.

