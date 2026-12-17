# HERO Intro Assets — Drop-In Folder Guide

Place your real newspaper photographs and supporting documentary photographs in the three scenario folders below.
The preloader automatically bundles and aligns everything inside `intro-assets/` at build & dev time — **no code changes required**.

## Folder Structure

```
intro-assets/
├── scenario-01/
│   ├── newspaper_01.jpg        (or .png / .webp — replaces mock newspaper_01.svg)
│   ├── photo_01_01.jpg         (supporting photo 1)
│   ├── ...
│   └── photo_01_10.jpg         (supporting photo 10)
├── scenario-02/
│   ├── newspaper_02.jpg
│   ├── photo_02_01.jpg
│   ├── ...
│   └── photo_02_10.jpg
└── scenario-03/
    ├── newspaper_03.jpg
    ├── photo_03_01.jpg
    ├── ...
    └── photo_03_10.jpg
```

## How Replacement Works

1. **Same logical name, any image format:** Drop `newspaper_01.jpg` (or `.png` / `.webp`) into `scenario-01/`. Raster formats (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) automatically take priority over the `.svg` mock files, even if you leave the mock `.svg` in place.
2. **Custom filenames also work:** If you drop any other raster files into `scenario-01/` alongside `newspaper_01.*`, they are sorted alphabetically and assigned as Scenario 01's supporting photographs.
3. **Strict isolation:** Scenario 01 only reads from `scenario-01/`, Scenario 02 from `scenario-02/`, and Scenario 03 from `scenario-03/`.
