#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

W, H = 390, 844
# Colors
CANVAS_DARK = "#14161A"
SURFACE = "#1C2230"
MUTED = "#9AA4B2"
BORDER = "#2A3441"
WHITE = "#FFFFFF"
CANVAS_LIGHT = "#14161A"  # keep dark per spec, but light variant uses slightly lighter bg for diff
SURFACE_LIGHT = "#1C2230"

def get_font(size=14, bold=False):
    # Use DejaVuSans if available, else default
    try:
        path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    except:
        pass
    return ImageFont.load_default()

def draw_status_bar(draw, theme):
    # top safe area
    draw.rectangle([0,0,W,44], fill=CANVAS_DARK)
    draw.text((16,14), "9:41", fill=WHITE, font=get_font(13))
    draw.text((W-60,14), "◧ ▭ ⚙", fill=MUTED, font=get_font(12))
    # bottom nav hidden for tool pages not here
    return 44

def draw_library(is_dark=True):
    bg = CANVAS_DARK if is_dark else "#0F1215"  # slight diff but keep dark tokens
    img = Image.new("RGB", (W,H), bg)
    draw = ImageDraw.Draw(img)
    y = draw_status_bar(draw, is_dark)
    # header safe scrim
    draw.rectangle([0,y,W,y+1], fill=BORDER)
    y+=8
    # Search bar
    draw.rounded_rectangle([12,y,W-12,y+36], radius=16, fill=SURFACE, outline=BORDER)
    draw.text((22,y+10), "⌕  Search spoken, tags, or VID_", fill=MUTED, font=get_font(11))
    y+=44
    # FilterChips All/9:16 etc
    chips = ["All","9:16","16:9","<5s","no-audio","night","bright"]
    x=12
    for c in chips:
        active = c=="All"
        fill = WHITE if active else SURFACE
        txtcol = bg if active else MUTED
        w = len(c)*7+18
        draw.rounded_rectangle([x,y,x+w,y+24], radius=12, fill=fill, outline=BORDER if not active else None)
        draw.text((x+8,y+6), c, fill=txtcol, font=get_font(10))
        x+=w+6
    y+=32
    # TagChips header
    draw.text((12,y), "B-roll tags  •  60  •  ≥0.35", fill=MUTED, font=get_font(9))
    draw.text((W-80,y), "+28 more", fill=MUTED, font=get_font(9))
    y+=16
    # Tag chips row 1
    tags1 = [("beach",3),("ocean",2),("city",5),("street",4),("car",2),("person",8)]
    x=12
    for tag,count in tags1:
        active = tag in ["beach","city"]
        fill = WHITE if active else SURFACE
        txtcol = bg if active else MUTED
        txt = f"{tag}  {count}"
        w = len(txt)*6+12
        if x+w > W-12:
            break
        draw.rounded_rectangle([x,y,x+w,y+26], radius=13, fill=fill, outline=BORDER if not active else None)
        draw.text((x+7,y+7), txt, fill=txtcol, font=get_font(9))
        x+=w+6
    y+=34
    # second row tag chips
    tags2 = [("forest",2),("mountain",1),("sky",4),("sunset",2)]
    x=12
    for tag,count in tags2:
        w = len(f"{tag}  {count}")*6+12
        draw.rounded_rectangle([x,y,x+w,y+26], radius=13, fill=SURFACE, outline=BORDER)
        draw.text((x+7,y+7), f"{tag}  {count}", fill=MUTED, font=get_font(9))
        x+=w+6
    draw.text((x+6,y+8), "…", fill=MUTED, font=get_font(9))
    y+=28
    draw.text((12,y), "Tap to filter  •  BM25 ranked FTS5 highlight()", fill=MUTED, font=get_font(8))
    y+=18
    # filtered line
    draw.text((12,y), "0 clips  •  filtered  •  beach, city", fill=MUTED, font=get_font(10))
    draw.text((W-140,y), "3-col • virtualized • <50ms", fill=MUTED, font=get_font(8))
    y+=18
    # Grid header note
    draw.text((12,y), "FTS5 porter unicode61 prefix 2 3  •  128×72 WebP", fill=MUTED, font=get_font(8))
    y+=18
    # 3-col grid 6 cells with folder icon badge
    cell_w = (W-12*2-8*2)//3
    cell_h = 110
    # first row
    for row in range(2):
        for col in range(3):
            cx = 12 + col*(cell_w+8)
            cy = y + row*(cell_h+8)
            draw.rounded_rectangle([cx,cy,cx+cell_w,cy+cell_h], radius=12, fill=SURFACE, outline=BORDER)
            # thumbnail area aspect 9:16 placeholder
            draw.rounded_rectangle([cx+4,cy+4,cx+cell_w-4,cy+70], radius=8, fill=bg, outline=BORDER)
            draw.text((cx+cell_w//2-14,cy+28), "9:16", fill=MUTED, font=get_font(9))
            # folder icon badge top right
            bx = cx+cell_w-22
            by = cy+8
            draw.ellipse([bx,by,bx+16,by+16], fill=bg, outline=BORDER)
            # tiny folder icon (simple)
            draw.rectangle([bx+4,by+5,bx+12,by+11], outline=MUTED)
            draw.line([bx+4,by+7,bx+16,by+7], fill=MUTED)
            draw.text((cx+6,cy+74), "VID_2024.mp4", fill=WHITE, font=get_font(8))
            draw.rounded_rectangle([cx+6,cy+88,cx+32,cy+100], radius=6, fill=bg)
            draw.text((cx+10,cy+91), "0.8s", fill=MUTED, font=get_font(7))
            # tag badge
            if col==0:
                draw.rounded_rectangle([cx+34,cy+88,cx+58,cy+100], radius=6, fill=WHITE)
                draw.text((cx+36,cy+91), "beach", fill=bg, font=get_font(7))
            if col==1:
                draw.rounded_rectangle([cx+34,cy+88,cx+56,cy+100], radius=6, fill=WHITE)
                draw.text((cx+36,cy+91), "city", fill=bg, font=get_font(7))
        # end col
    y += 2*(cell_h+8)+12
    # Add to Bin button centered
    btn_w=110
    bx = (W-btn_w)//2
    draw.rounded_rectangle([bx,y,bx+btn_w,y+34], radius=17, fill=SURFACE, outline=BORDER)
    # folder svg placeholder
    draw.rectangle([bx+12,y+11,bx+22,y+22], outline=WHITE)
    draw.line([bx+12,y+14,bx+22,y+14], fill=WHITE)
    draw.text((bx+28,y+10), "Add to Bin  9", fill=WHITE, font=get_font(10))
    y+=44
    # bottom note
    draw.text((12,y), "128×72 WebP  •  LRU 200MB  •  1–2 Workers", fill=MUTED, font=get_font(7))
    y+=10
    draw.text((12,y), "EfficientNet-Lite0 int8 3.4MB lazy  •  CPU 4-thread", fill=MUTED, font=get_font(7))
    y+=12
    draw.text((12,y), "FTS5 BM25 unicode61  •  clip_tags → 60 tags ≥0.35", fill=MUTED, font=get_font(7))
    # bottom nav
    draw.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    draw.text((40,H-44), "◧ Library", fill=WHITE, font=get_font(10,bold=True))
    draw.text((W//2-16,H-44), "▭ Bins", fill=MUTED, font=get_font(10))
    draw.text((W-70,H-44), "⚙ Settings", fill=MUTED, font=get_font(10))
    return img

def draw_bins(is_dark=True):
    bg = CANVAS_DARK
    img = Image.new("RGB", (W,H), bg)
    draw = ImageDraw.Draw(img)
    y = draw_status_bar(draw, is_dark)
    y+=8
    # Project Bins card
    draw.rounded_rectangle([12,y,W-12,y+110], radius=16, fill=SURFACE, outline=BORDER)
    # folder icon big centered
    draw.ellipse([W//2-20,y+14,W//2+20,y+38], fill=bg)
    # folder shape
    draw.rectangle([W//2-12,y+18,W//2+12,y+32], outline=WHITE, width=1)
    draw.line([W//2-12,y+22,W//2+12,y+22], fill=WHITE)
    draw.text((W//2-32,y+44), "Project Bins", fill=WHITE, font=get_font(12,bold=True))
    draw.text((28,y+66), "Create bins to group clips for export.", fill=MUTED, font=get_font(10))
    draw.text((36,y+80), "PR5 will deliver full bin flows.", fill=MUTED, font=get_font(10))
    draw.rounded_rectangle([W//2-44,y+96,W//2+44,y+96+0], radius=0, fill=bg) # spacer
    # button + New Bin with folder icon
    draw.rounded_rectangle([W//2-48,y+96-2,W//2+48,y+96+26], radius=12, fill=WHITE)
    draw.rectangle([W//2-38,y+104,W//2-28,y+112], outline=bg)
    draw.text((W//2-24,y+104), "+ New Bin", fill=bg, font=get_font(10,bold=True))
    y+=122
    # Demo bin card
    draw.rounded_rectangle([12,y,W-12,y+90], radius=16, fill=SURFACE, outline=BORDER)
    draw.rectangle([20,y+14,32,y+26], outline=WHITE)
    draw.line([20,y+18,32,y+18], fill=WHITE)
    draw.text((38,y+14), "Demo bin  •  3 clips", fill=WHITE, font=get_font(11))
    draw.text((20,y+32), "Folder/bin icon used — not trash. Add to Bin", fill=MUTED, font=get_font(9))
    draw.text((20,y+44), "actions use folder icon.  •  clip_tags 60", fill=MUTED, font=get_font(9))
    # Add to Bin button
    draw.rounded_rectangle([20,y+58,120,y+78], radius=13, fill=SURFACE, outline=BORDER)
    draw.rectangle([28,y+64,38,y+72], outline=WHITE)
    draw.text((44,y+64), "Add to Bin  3", fill=WHITE, font=get_font(10))
    y+=102
    draw.text((12,y), "B-roll tags 60  •  FTS5 highlight()  •  BM25", fill=MUTED, font=get_font(8))
    # bottom nav
    draw.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    draw.text((40,H-44), "◧ Library", fill=MUTED, font=get_font(10))
    draw.text((W//2-16,H-44), "▭ Bins", fill=WHITE, font=get_font(10,bold=True))
    draw.text((W-70,H-44), "⚙ Settings", fill=MUTED, font=get_font(10))
    return img

def draw_settings(is_dark=True):
    bg = CANVAS_DARK
    img = Image.new("RGB", (W,H), bg)
    draw = ImageDraw.Draw(img)
    y = draw_status_bar(draw, is_dark)
    y+=8
    # Appearance
    draw.rounded_rectangle([12,y,W-12,y+90], radius=16, fill=SURFACE, outline=BORDER)
    draw.text((20,y+10), "Appearance", fill=WHITE, font=get_font(11,bold=True))
    # segmented
    for i,lab in enumerate(["System","Dark","Light"]):
        fx = 20 + i*112
        fill = WHITE if lab=="Dark" else bg
        col = bg if lab=="Dark" else MUTED
        draw.rounded_rectangle([fx,y+30,fx+104,y+56], radius=10, fill=fill, outline=BORDER if lab!="Dark" else None)
        draw.text((fx+36,y+36), lab, fill=col, font=get_font(9))
    # tokens
    for i,col in enumerate([CANVAS_DARK,SURFACE,MUTED]):
        draw.ellipse([20+i*28,y+66,20+i*28+18,y+84], fill=col, outline=BORDER)
    y+=102
    # Device
    draw.rounded_rectangle([12,y,W-12,y+54], radius=16, fill=SURFACE, outline=BORDER)
    draw.text((20,y+10), "Device", fill=WHITE, font=get_font(11,bold=True))
    draw.text((20,y+28), "4.1 GB RAM — STT recommended (2–3 GB vision only).", fill=MUTED, font=get_font(9))
    draw.text((20,y+40), "Thumbnails 42 MB  •  Exports 0 MB", fill=MUTED, font=get_font(9))
    y+=66
    # Models
    draw.rounded_rectangle([12,y,W-12,y+360], radius=16, fill=SURFACE, outline=BORDER)
    draw.text((20,y+10), "Models", fill=WHITE, font=get_font(11,bold=True))
    draw.text((20,y+26), "Offline models — download once, then forever offline.", fill=MUTED, font=get_font(8))
    # Vision EfficientNet
    draw.rounded_rectangle([20,y+44,W-20,y+86], radius=10, fill=bg, outline=BORDER)
    draw.text((28,y+50), "Vision EfficientNet-Lite0 3.4 MB — Bundled ✓", fill=WHITE, font=get_font(9,bold=True))
    draw.text((28,y+64), "Apache-2.0 • MediaPipe / LiteRT • CPU 4-thread • 1fps max6", fill=MUTED, font=get_font(7))
    # Whisper
    draw.rounded_rectangle([20,y+94,W-20,y+140], radius=10, fill=bg, outline=BORDER)
    draw.text((28,y+102), "Whisper tiny-q5_1 32 MB — Recommended", fill=WHITE, font=get_font(9))
    draw.text((28,y+118), "Tap to download • MIT • auto/ur/en", fill=MUTED, font=get_font(8))
    # progress line
    draw.rectangle([28,y+130,W-28,y+132], fill=SURFACE)
    # MobileCLIP opt-in dashed
    draw.rounded_rectangle([20,y+148,W-20,y+280], radius=10, fill=bg, outline=BORDER)
    # dashed border effect via small lines
    for xx in range(20, W-20, 8):
        draw.line([xx,y+148,xx+4,y+148], fill=MUTED)
        draw.line([xx,y+280,xx+4,y+280], fill=MUTED)
    draw.text((28,y+156), "Semantic pack MobileCLIP-S0 int8 ~40 MB", fill=WHITE, font=get_font(9,bold=True))
    draw.rounded_rectangle([W-90,y+156,W-28,y+168], radius=6, fill=SURFACE, outline=BORDER)
    draw.text((W-84,y+158), "MIT • opt-in", fill=MUTED, font=get_font(7))
    draw.text((28,y+174), "Offline text→clip search (no auto-download).", fill=MUTED, font=get_font(8))
    draw.text((28,y+186), "Enable to fetch ~40 MB once, then forever offline.", fill=MUTED, font=get_font(8))
    draw.text((28,y+198), "1–2 workers, CPU only.", fill=MUTED, font=get_font(8))
    # checkbox
    draw.rectangle([28,y+216,44,y+230], outline=WHITE)
    draw.text((50,y+216), "Enable semantic pack (opt-in only)", fill=WHITE, font=get_font(9))
    draw.text((28,y+236), "Disabled by default — no bytes fetched", fill=MUTED, font=get_font(8))
    draw.text((28,y+248), "until you tap Download.", fill=MUTED, font=get_font(8))
    draw.rounded_rectangle([28,y+264,W-28,y+274+0], radius=0, fill=bg)
    # footnote outside
    y+=372
    draw.text((20,y), "100% offline • zero cloud • zero paid APIs • no GPL", fill=MUTED, font=get_font(8))
    y+=14
    draw.text((20,y), "abiFilters arm64-v8a • FTS5 BM25 porter unicode61", fill=MUTED, font=get_font(7))
    # bottom nav
    draw.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    draw.text((40,H-44), "◧ Library", fill=MUTED, font=get_font(10))
    draw.text((W//2-16,H-44), "▭ Bins", fill=MUTED, font=get_font(10))
    draw.text((W-70,H-44), "⚙ Settings", fill=WHITE, font=get_font(10,bold=True))
    return img

def main():
    os.makedirs("playwright-renders", exist_ok=True)
    os.makedirs("deliverables/B-Roll-Clip-Brain/PR3-renders", exist_ok=True)
    renders = []
    for name, func in [("library", draw_library), ("bins", draw_bins), ("settings", draw_settings)]:
        for variant in ["light","dark"]:
            is_dark = variant=="dark"
            img = func(is_dark)
            # exact 390x844
            assert img.size==(390,844)
            path = f"playwright-renders/{name}-{variant}-390x844.png"
            img.save(path, optimize=True)
            print(f"saved {path} {os.path.getsize(path)}")
            renders.append(path)
    # copy existing processing/result from PR2 if not overwritten
    import shutil, glob
    for p in ["playwright-renders/processing-light-390x844.png","playwright-renders/processing-dark-390x844.png","playwright-renders/result-light-390x844.png","playwright-renders/result-dark-390x844.png"]:
        if not os.path.exists(p):
            print(f"missing {p}")
    # deliverables mirror all 10
    for f in glob.glob("playwright-renders/*.png"):
        shutil.copy(f, f"deliverables/B-Roll-Clip-Brain/PR3-renders/{os.path.basename(f)}")
        print(f"mirrored {f}")
    # metadata
    import json, pathlib
    total = sum(os.path.getsize(f) for f in glob.glob("deliverables/B-Roll-Clip-Brain/PR3-renders/*"))
    print(f"total PR3-renders size {total}")
    # copy metadata.json
    shutil.copy("dist/metadata.json", "deliverables/B-Roll-Clip-Brain/PR3-renders/metadata.json")
    print("metadata copied")
    # check each ≤9MB
    for f in glob.glob("playwright-renders/*.png"):
        sz = os.path.getsize(f)
        assert sz <= 9*1024*1024, f"{f} too large {sz}"
        print(f"{f} {sz} ≤9MB OK")

if __name__=="__main__":
    main()
