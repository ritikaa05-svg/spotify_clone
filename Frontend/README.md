# Sonora frontend

This is the first frontend layer for the Spotify clone. It is intentionally
usable without a running database: the home page uses sample tracks while the
interaction and visual structure are developed.

## Run it

```bash
npm install
npm run dev
```

The app opens at the Vite URL shown in the terminal (usually
`http://localhost:5173`).

## Project map

- `src/main.jsx`: page state, reusable components, sample catalog, and the mini-player.
- `src/styles.css`: responsive visual system and layout.
- `src/api.js`: the isolated API client for the existing Express routes.

The API client uses `VITE_API_URL` when provided and defaults to
`http://localhost:3000/api`. The next integration step can replace the sample
catalog with `musicApi.getAll()` and wire the auth modal to `authApi`.
