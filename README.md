# Immersive 3D Supermarket

A full-screen React Three Fiber supermarket experience. This first version
contains one category, **Beverages**, and animates the camera to a viewpoint
authored in Blender.

The initial camera uses `Target_Entrance`, faces the center of
`Integrated_Store_Entrance`, and follows a damped scroll path through the doors
into the store. Selecting Beverages takes over from the current scroll position
and animates to `Target_Beverages`.

## Model setup

1. Copy the Blender export to `src/assets/supermarket.glb`.
2. In Blender, make sure the GLB contains an Empty named exactly
   `Target_Beverages` and an entrance Empty named `Target_Entrance`.
3. Position and rotate each Empty as the desired camera viewpoint. The camera
   uses the Empty's complete world transform, including parent transforms.

## Run locally

```bash
npm install
npm run dev
```

Create an optimized production bundle with `npm run build`.

## Structure

```text
src/
├── assets/
│   └── supermarket.glb
├── components/
│   ├── CameraController.jsx
│   ├── Scene.jsx
│   ├── Sidebar.jsx
│   └── Supermarket.jsx
├── App.jsx
├── main.jsx
└── styles.css
```
