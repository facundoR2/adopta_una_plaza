# React + Vite

## Subida de imágenes a Cloudinary

La aplicación sube las imágenes directamente a Cloudinary desde el navegador y guarda en el backend la URL segura devuelta. Para habilitarlo, configura en `frontend/.env`:

```env
VITE_CLOUDINARY_CLOUD_NAME=tu_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET1=tu_preset_de_noticias
VITE_CLOUDINARY_UPLOAD_PRESET2=tu_preset_de_avances
```

Los presets deben estar configurados como **unsigned** en Cloudinary. El preset de avances es el que se usa en los formularios de avances; el de noticias se mantiene para ese tipo de subida.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
