# 5 Unique 3D Scroll Patterns (×2 projects each) — ALL COMPLETE

| Pattern | Projects | Scroll mechanic | Port |
|---------|----------|-----------------|------|
| **A — Immersive Tunnel** | ChurnSight, SupplyMind | Camera dives through 3D data tunnel / command center | 3000, 3008 |
| **B — Horizontal Flythrough** | FlowDiag, ReviewIQ | Camera flies along X-axis through pipeline / sentiment stream | 3002, 3007 |
| **C — Depth Parallax Stack** | ClassroomOS, LocalPulse | 3 Z-layers scroll at different speeds | 3001, 3005 |
| **D — Snap Scene Morph** | LexiCraft, TalentMap | Scene crossfades between distinct 3D states per act | 3004, 3009 |
| **E — Cinematic Acts** | Ghost Writer, PitchOS | Full-screen acts with cinematic camera + crossfade 3D | 3003, 3006 |

## Tech: `@react-three/drei` ScrollControls + Scroll html

Each landing page uses:
- Fixed fullscreen Canvas with scroll-linked 3D
- HTML content in `<Scroll html>` synced to scroll
- Unique layout per project (not shared boilerplate)

## Preview all

```
ChurnSight AI    http://localhost:3000
ClassroomOS AI   http://localhost:3001
FlowDiag AI      http://localhost:3002
Ghost Writer     http://localhost:3003
LexiCraft AI     http://localhost:3004
LocalPulse AI    http://localhost:3005
PitchOS AI       http://localhost:3006
ReviewIQ AI      http://localhost:3007
SupplyMind AI    http://localhost:3008
TalentMap AI     http://localhost:3009
```

Run per project: `npx next dev -p <port>`
