import os
import shutil
import zipfile
from PIL import Image

SRC_DIR = r"c:\Users\PAXXON\Downloads\pockmate-logo-files"
OUT_DIR = r"c:\Users\PAXXON\Downloads\pockmate-logo-files"
PUB_DIR = r"e:\Azenn\Wallet\public"
PUB_BRAND = r"e:\Azenn\Wallet\public\brand"

os.makedirs(PUB_BRAND, exist_ok=True)
os.makedirs(PUB_DIR, exist_ok=True)

fav_img_path = os.path.join(SRC_DIR, "pockmate-favicon.png")
icon_img_path = os.path.join(SRC_DIR, "pockmate-icon.png")

if not os.path.exists(fav_img_path):
    raise FileNotFoundError(f"Missing {fav_img_path}")

fav_img = Image.open(fav_img_path).convert("RGBA")
icon_img = Image.open(icon_img_path).convert("RGBA")

# 1. Generate multi-resolution favicon.ico
ico_sizes = [(16, 16), (32, 32), (48, 48), (64, 64)]
ico_images = [fav_img.resize(s, Image.Resampling.LANCZOS) for s in ico_sizes]

dest_ico_dl = os.path.join(OUT_DIR, "favicon.ico")
dest_ico_pub = os.path.join(PUB_DIR, "favicon.ico")

fav_img.save(dest_ico_dl, format="ICO", sizes=ico_sizes)
fav_img.save(dest_ico_pub, format="ICO", sizes=ico_sizes)
print("Saved favicon.ico")

# 2. Generate standard web favicon sizes
fav_sizes = {
    "favicon-16x16.png": (16, 16),
    "favicon-32x32.png": (32, 32),
    "apple-touch-icon.png": (180, 180),
    "android-chrome-192x192.png": (192, 192),
    "android-chrome-512x512.png": (512, 512),
}

for name, size in fav_sizes.items():
    resized = fav_img.resize(size, Image.Resampling.LANCZOS)
    resized.save(os.path.join(OUT_DIR, name), "PNG")
    resized.save(os.path.join(PUB_DIR, name), "PNG")
    resized.save(os.path.join(PUB_BRAND, name), "PNG")
    print(f"Saved {name} ({size[0]}x{size[1]})")

# 3. Generate icon sizes
icon_sizes = {
    "pockmate-icon-64.png": (64, 64),
    "pockmate-icon-128.png": (128, 128),
    "pockmate-icon-256.png": (256, 256),
    "pockmate-icon-512.png": (512, 512),
}
for name, size in icon_sizes.items():
    resized = icon_img.resize(size, Image.Resampling.LANCZOS)
    resized.save(os.path.join(OUT_DIR, name), "PNG")
    resized.save(os.path.join(PUB_BRAND, name), "PNG")
    print(f"Saved {name} ({size[0]}x{size[1]})")

# 4. Generate WebP formats for all existing PNGs
png_files = [
    "pockmate-primary.png",
    "pockmate-navbar.png",
    "pockmate-stacked.png",
    "pockmate-reversed.png",
    "pockmate-icon.png",
    "pockmate-favicon.png"
]

for p in png_files:
    full_p = os.path.join(SRC_DIR, p)
    if os.path.exists(full_p):
        webp_name = p.replace(".png", ".webp")
        with Image.open(full_p) as im:
            im.save(os.path.join(OUT_DIR, webp_name), "WEBP", quality=95)
            im.save(os.path.join(PUB_BRAND, webp_name), "WEBP", quality=95)
            print(f"Saved WebP: {webp_name}")

# 5. Copy all SVGs to public/brand and public root
svg_files = [
    "pockmate-favicon.svg",
    "pockmate-icon.svg",
    "pockmate-navbar.svg",
    "pockmate-primary.svg",
    "pockmate-reversed.svg",
    "pockmate-stacked.svg"
]
for s in svg_files:
    src_svg = os.path.join(SRC_DIR, s)
    if os.path.exists(src_svg):
        shutil.copy(src_svg, os.path.join(PUB_BRAND, s))
        if s == "pockmate-favicon.svg":
            shutil.copy(src_svg, os.path.join(PUB_DIR, "favicon.svg"))
        print(f"Copied SVG: {s}")

# Also copy standard primary pngs
for p in png_files:
    src_p = os.path.join(SRC_DIR, p)
    if os.path.exists(src_p):
        shutil.copy(src_p, os.path.join(PUB_BRAND, p))

# 6. Generate site.webmanifest
manifest_content = """{
  "name": "POCKMATE — Personal Finance Manager",
  "short_name": "POCKMATE",
  "description": "Your pocket money, in control. Friendly, smart, student-first multi-bank wallet.",
  "icons": [
    {
      "src": "/brand/android-chrome-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/brand/android-chrome-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    },
    {
      "src": "/brand/pockmate-favicon.svg",
      "sizes": "any",
      "type": "image/svg+xml"
    }
  ],
  "theme_color": "#87A96B",
  "background_color": "#FAF8F5",
  "display": "standalone",
  "start_url": "/"
}
"""

with open(os.path.join(OUT_DIR, "site.webmanifest"), "w", encoding="utf-8") as f:
    f.write(manifest_content)
with open(os.path.join(PUB_DIR, "site.webmanifest"), "w", encoding="utf-8") as f:
    f.write(manifest_content)
print("Saved site.webmanifest")

# 7. Generate BRAND_GUIDE.md
brand_guide = """# POCKMATE — Brand Identity & Asset Guide

> **Tagline**: *Your pocket money, in control.*  
> **Brand Personality**: Friendly · Smart · Student-first · Minimal

---

## 1. Brand Philosophy & Visual Concept
POCKMATE is designed specifically for students managing their pocket money, daily campus expenses (canteen, chai, printouts, recharges), and inter-bank advances.

- **The Pocket**: A clean, rounded pocket symbolizing safe-keeping and simplicity. The subtle smile stitching gives it warmth, friendliness, and an approachable feel.
- **The Peeking Coin**: An energetic accent coin featuring the Indian Rupee (₹) symbol peeking out from the pocket, conveying growth, savings, and readiness.
- **The Typography**: Bold, modern geometric sans-serif:
  - **POCK** rendered in Deep Earth Brown (`#5A3E2B`) for trust and stability.
  - **MATE** rendered in Primary Sage Green (`#87A96B`) for friendship, vitality, and youth.

---

## 2. Official Color Palette

| Role | Color Name | Hex | RGB | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Primary** | Sage Green | `#87A96B` | `rgb(135, 169, 107)` | Brand mark, pocket, positive cash flow, active tabs |
| **Primary Dark** | Deep Brown | `#5A3E2B` | `rgb(90, 62, 43)` | Main typography, authoritative headers, dark accents |
| **Accent** | Warm Orange | `#D5851F` | `rgb(213, 133, 31)` | Rupee coin, notifications, debt alerts, highlights |
| **Surface** | Cream Off-White | `#FAF8F5` | `rgb(250, 248, 245)` | App background, tile backgrounds, calm surfaces |
| **Neutral** | Soft Card Cream | `#F5F1E9` | `rgb(245, 241, 233)` | Card surfaces, borders, input backgrounds |

---

## 3. Modular Brand Parts & Hierarchy

### A. Primary Logo (Full Lockup)
- **Files**: `pockmate-primary.svg`, `pockmate-primary.png`, `pockmate-primary.webp`
- **Composition**: Icon Mark + "POCKMATE" Wordmark + "Your pocket money, in control." Tagline
- **Best For**: Website header hero, splash screens, documentation, printouts, statements.

### B. Compact Navbar Logo
- **Files**: `pockmate-navbar.svg`, `pockmate-navbar.png`, `pockmate-navbar.webp`
- **Composition**: Icon Mark + "POCKMATE" Wordmark (No tagline)
- **Best For**: Navigation bars, mobile headers, sidebars, compact headers (height $\le 48\\text{px}$).

### C. Stacked Logo (Centered Lockup)
- **Files**: `pockmate-stacked.svg`, `pockmate-stacked.png`, `pockmate-stacked.webp`
- **Composition**: Icon Mark centered on top $\\rightarrow$ "POCKMATE" in middle $\\rightarrow$ Tagline at bottom.
- **Best For**: App launch splash screen, PIN unlock screen, square social profile avatars.

### D. Reversed / Dark Mode Logo
- **Files**: `pockmate-reversed.svg`, `pockmate-reversed.png`, `pockmate-reversed.webp`
- **Composition**: Icon Mark with high-contrast light typography on dark backgrounds.
- **Best For**: Dark mode navigation, dark cards, footer banners.

### E. Standalone Brand Mark / App Icon
- **Files**: `pockmate-icon.svg`, `pockmate-icon.png`, `pockmate-icon-128.png`, `pockmate-icon-256.png`, `pockmate-icon-512.png`
- **Composition**: The smiling pocket with the golden ₹ coin.
- **Best For**: Mobile app launcher icon, button badges, watermark, avatars.

### F. Favicon Suite
- **Files**:
  - `favicon.ico` (Multi-size 16x16, 32x32, 48x48, 64x64)
  - `favicon.svg` (Scalable vector favicon for modern browsers)
  - `favicon-16x16.png` & `favicon-32x32.png` (Standard web tabs)
  - `apple-touch-icon.png` (180x180 iOS Home Screen icon)
  - `android-chrome-192x192.png` & `android-chrome-512x512.png` (PWA Android icons)
  - `site.webmanifest` (Web app manifest)
- **Best For**: Browser tabs, bookmarks, mobile homescreen shortcuts, PWA installs.

---

## 4. Clear Space & Usage Rules
1. **Never alter colors**: Keep the pocket in `#87A96B` and the coin in `#D5851F`.
2. **Preserve proportions**: Do not stretch or distort the smile or the coin.
3. **Minimum Sizes**:
   - Primary lockup with tagline: Minimum width `160px`.
   - Navbar lockup without tagline: Minimum width `100px`.
   - Icon mark: Minimum size `24px x 24px`.
"""

with open(os.path.join(OUT_DIR, "BRAND_GUIDE.md"), "w", encoding="utf-8") as f:
    f.write(brand_guide)
with open(os.path.join(PUB_BRAND, "BRAND_GUIDE.md"), "w", encoding="utf-8") as f:
    f.write(brand_guide)
print("Saved BRAND_GUIDE.md")

# 8. Re-package clean ZIP archive with clear subfolders
ZIP_PATH = r"c:\Users\PAXXON\Downloads\pockmate-logo-files.zip"
with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
    # 01-Logo-Lockups
    lockup_files = [
        "pockmate-primary.png", "pockmate-primary.svg", "pockmate-primary.webp",
        "pockmate-navbar.png", "pockmate-navbar.svg", "pockmate-navbar.webp",
        "pockmate-stacked.png", "pockmate-stacked.svg", "pockmate-stacked.webp",
        "pockmate-reversed.png", "pockmate-reversed.svg", "pockmate-reversed.webp",
    ]
    for f in lockup_files:
        src = os.path.join(OUT_DIR, f)
        if os.path.exists(src):
            zf.write(src, arcname=f"01-Logo-Lockups/{f}")

    # 02-App-Icon-Mark
    icon_files = [
        "pockmate-icon.png", "pockmate-icon.svg", "pockmate-icon.webp",
        "pockmate-icon-64.png", "pockmate-icon-128.png", "pockmate-icon-256.png", "pockmate-icon-512.png"
    ]
    for f in icon_files:
        src = os.path.join(OUT_DIR, f)
        if os.path.exists(src):
            zf.write(src, arcname=f"02-App-Icon-Mark/{f}")

    # 03-Favicon-Package
    fav_files = [
        "favicon.ico", "favicon.svg", "pockmate-favicon.svg", "pockmate-favicon.png", "pockmate-favicon.webp",
        "favicon-16x16.png", "favicon-32x32.png",
        "apple-touch-icon.png", "android-chrome-192x192.png", "android-chrome-512x512.png",
        "site.webmanifest"
    ]
    for f in fav_files:
        src = os.path.join(OUT_DIR, f)
        if os.path.exists(src):
            zf.write(src, arcname=f"03-Favicon-Package/{f}")

    # Root guide
    guide_path = os.path.join(OUT_DIR, "BRAND_GUIDE.md")
    if os.path.exists(guide_path):
        zf.write(guide_path, arcname="BRAND_GUIDE.md")

print("Successfully packaged updated ZIP archive:", ZIP_PATH)
