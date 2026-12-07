# ScrollEffects (Web Port)

Interactive React + Vite web port of **SwiftUI Decoded Episode 001: `scrollTransition` vs `visualEffect`**.

- **Explore (`scrollTransition`)**: Vertical card feed where destination cards fade, scale down, and blur as they enter and leave the viewport.
- **Featured (`visualEffect`)**: Horizontal 3D carousel where cards rotate on the Y-axis, scale, and shift vertically based on their exact distance from the scroll center, complete with a **Snap** toggle and interactive **PageDots**.
- **Accessibility**: Respects `prefers-reduced-motion` across both views.

## Development

```bash
npm install
npm run dev
```

Runs on port `3000` (`0.0.0.0`).
