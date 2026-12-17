# HERO Intro Assets — Drop-In Folder & Dimensions Guide

Place your real newspaper cuttings and supporting documentary photographs in the three scenario folders below.
The preloader and the **COLLAGE [A]** archive view automatically bundle and align everything inside `intro-assets/` — **no code changes required**.

## Recommended Image Dimensions & Aspect Ratios

### 1. Initial Newspaper Cuttings (`newspaper_01`, `newspaper_02`, `newspaper_03`)
- **Recommended Size:** `1200 × 1560 px` (or `1000 × 1300 px` / `800 × 1040 px`)
- **Aspect Ratio:** `3:4` to `10:13` vertical broadsheet portrait *(any natural aspect ratio is preserved automatically with `object-contain`)*
- **Target File Weight:** `200 KB – 1.2 MB` (`.jpg` quality 82–88 or `.webp`)
- **Presentation:** Rendered centered inside a physical newsprint cutting frame with serrated trim edges and corner drafting tape.

### 2. Supporting Photographs (`photo_XX_01` through `photo_XX_10`)
Mix portrait, landscape, and square plates for an authentic physical photo-dump collage:
- **Landscape plates:** `1200 × 800 px` (`3:2`) or `1080 × 810 px` (`4:3`)
- **Portrait plates:** `800 × 1060 px` (`3:4`)
- **Square plates:** `900 × 900 px` (`1:1`)
- **Minimum short side:** `720 px` · **Maximum long side:** `1600 px` (keeps decode time under ~150 ms)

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

1. **Raster formats take priority:** Drop `newspaper_01.jpg` (or `.png` / `.webp` / `.avif`) into `scenario-01/`. It automatically overrides `newspaper_01.svg` even if the `.svg` mock file stays in the folder.
2. **Custom filenames also work:** Any other image files placed in `scenario-XX/` are sorted alphabetically and assigned to that scenario's supporting collage.
3. **Strict isolation:** Scenario 01 only reads from `scenario-01/`, Scenario 02 from `scenario-02/`, and Scenario 03 from `scenario-03/`. All 3 newspaper cuttings and all 30 photographs are brought together in the **Final Collage** and in the **COLLAGE [A]** viewer inside HERO.
