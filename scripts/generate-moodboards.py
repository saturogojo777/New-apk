#!/usr/bin/env python3
"""Generate 3 moodboard renders 390x844 for Clip Brain Research Spike"""
from PIL import Image, ImageDraw, ImageFont
import os, pathlib

W, H = 390, 844
OUT_DIR = pathlib.Path("deliverables/B-Roll-Clip-Brain/research-spike")
OUT_DIR.mkdir(parents=True, exist_ok=True)

def get_font(size, bold=False):
    # Try Inter fallback to DejaVu
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        try:
            return ImageFont.truetype(p, size)
        except: pass
    return ImageFont.load_default()

def draw_moodboard(name, subtitle, colors, accent_name, accent_hex, accent2_name, accent2_hex, out_path, chosen=False):
    bg = colors["canvas"]
    surface = colors["surface"]
    border = colors["border"]
    text_p = colors["text_primary"]
    text_s = colors["text_secondary"]
    
    img = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(img)
    
    # Top bar
    d.rectangle([0,0,W,48], fill=surface)
    d.text((16,14), f"Clip Brain • {name}", fill=text_p, font=get_font(11, True))
    if chosen:
        # CHOSEN badge
        badge_bg = accent_hex
        d.rounded_rectangle([W-85,10,W-12,34], radius=8, fill=badge_bg)
        d.text((W-75,14), "CHOSEN", fill="#0A0E14", font=get_font(8, True))
    else:
        d.text((W-55,14), "OPTION", fill=text_s, font=get_font(9))
    d.text((16,30), subtitle, fill=text_s, font=get_font(8))
    
    # Hero color blocks
    y=70
    # Main palette strip
    for i, (label, hexc) in enumerate([
        ("canvas", colors["canvas"]),
        ("surface", colors["surface"]),
        ("border", colors["border"]),
        (accent_name, accent_hex),
        (accent2_name or "muted", accent2_hex or colors["border"]),
    ]):
        x = 16 + i*70
        d.rounded_rectangle([x,y,x+62,y+62], radius=12, fill=hexc, outline=border if hexc!=bg else border)
        d.text((x+6,y+68), label, fill=text_s, font=get_font(6))
        d.text((x+2,y+78), hexc, fill=text_s, font=get_font(6))
    
    # Card preview - Library grid mock
    y=170
    d.rounded_rectangle([12,y,W-12,y+140], radius=16, fill=surface, outline=border)
    d.text((20,y+10), "Library", fill=text_p, font=get_font(13, True))
    d.text((20,y+30), "24 clips • 3 bins", fill=text_s, font=get_font(9))
    # Thumbs
    for i in range(3):
        tx = 20 + i*122
        d.rounded_rectangle([tx,y+50,tx+110,y+110], radius=10, fill=border)
        # duration overlay mono
        d.rounded_rectangle([tx+62, y+92, tx+102, y+104], radius=6, fill="#000000AA")
        d.text((tx+66, y+93), "00:12", fill="#FFFFFF", font=get_font(7))
        # tag dot
        cx, cy = tx+10, y+62
        d.ellipse([cx-4,cy-4,cx+4,cy+4], fill=accent_hex)
    d.text((20,y+120), "Tag: beach • Tag: city • +2", fill=text_s, font=get_font(8))
    
    # Button row
    y+=160
    d.rounded_rectangle([12,y,W-12,y+100], radius=16, fill=surface, outline=border)
    d.text((20,y+10), "Actions", fill=text_p, font=get_font(11, True))
    # Primary button cyan/magenta
    d.rounded_rectangle([20,y+32,W//2-8,y+62], radius=12, fill=accent_hex)
    d.text((36,y+40), "Export", fill=bg, font=get_font(10, True))
    # Secondary
    sec_fill = accent2_hex if accent2_hex else border
    sec_text = bg if accent2_hex else text_p
    if accent2_hex:
        d.rounded_rectangle([W//2+8,y+32,W-20,y+62], radius=12, fill=sec_fill)
        d.text((W//2+22,y+40), "New Bin", fill=bg, font=get_font(10, True))
    else:
        d.rounded_rectangle([W//2+8,y+32,W-20,y+62], radius=12, fill=surface, outline=border)
        d.text((W//2+22,y+40), "New Bin", fill=text_p, font=get_font(10))
    d.text((20,y+72), "haptic light on tap • 200ms ease-out", fill=text_s, font=get_font(7))
    
    # Typography preview
    y+=120
    d.rounded_rectangle([12,y,W-12,y+130], radius=16, fill=surface, outline=border)
    d.text((20,y+12), "Typography", fill=text_p, font=get_font(11, True))
    d.text((20,y+32), "Inter 24 • Clip Title Bold", fill=text_p, font=get_font(12, True))
    d.text((20,y+50), "Inter 14 • secondary meta text", fill=text_s, font=get_font(9))
    d.text((20,y+68), "Mono 12 • 00:12 • 1080p • 11M", fill=accent_hex if chosen else text_s, font=get_font(9))
    d.text((20,y+88), "4pt grid  4  8  12  16  24  32", fill=text_s, font=get_font(7))
    d.text((20,y+102), "lucide 20px • 1.5px stroke • rounded", fill=text_s, font=get_font(7))
    
    # Bins preview
    y+=150
    d.rounded_rectangle([12,y,W-12,y+110], radius=16, fill=surface, outline=border)
    d.text((20,y+10), "Bins", fill=text_p, font=get_font(11, True))
    for i, (bn, cnt, accent) in enumerate([("Beach",12,True),("Work",8,False),("Travel",24,False)]):
        by = y+32 + i*22
        d.ellipse([20,by,34,by+14], fill=accent_hex if accent else border)
        d.text((42,by), bn, fill=text_p, font=get_font(10))
        # count badge
        bw = 28 if cnt<10 else 36
        bx = W-20-bw
        d.rounded_rectangle([bx,by,BW:=W-20,by+16], radius=8, fill=accent_hex if accent else border)
        # above fix: variable reuse, do simple
        d.rounded_rectangle([bx,by,W-20,by+16], radius=8, fill=accent_hex if accent else border)
        d.text((bx+6,by+2), str(cnt), fill=bg if accent else text_p, font=get_font(7, True))
    
    # Footer
    d.rectangle([0,H-28,W,H], fill=surface)
    d.text((16,H-20), f"390×844 • {name} • Clip Brain 1.0", fill=text_s, font=get_font(7))
    d.text((W-110,H-20), "B chosen • 1 task at a time", fill=text_s, font=get_font(7))
    
    img.save(out_path, "PNG", optimize=True)
    print(f"Saved {out_path} {os.path.getsize(out_path)} bytes")

# Define 3 palettes
palettes = {
    "A": {
        "name": "A — Minimal Dark Pro",
        "subtitle": "Linear/Notion • calm & premium • cyan muted",
        "canvas": "#0F141B",
        "surface": "#192230",
        "border": "#263548",
        "text_primary": "#E8EEF6",
        "text_secondary": "#8B9AB0",
        "accent": "#2E7CF6",
        "accent2": None,
        "accent_name": "accent",
        "accent2_name": None,
    },
    "B": {
        "name": "B — Creator Neon",
        "subtitle": "CapCut energy • dark + cyan/magenta • CHOSEN",
        "canvas": "#0A0E14",
        "surface": "#151D28",
        "border": "#26344A",
        "text_primary": "#E6EDF5",
        "text_secondary": "#8B98AF",
        "accent": "#00E0FF",
        "accent2": "#FF3B9A",
        "accent_name": "cyan",
        "accent2_name": "magenta",
    },
    "C": {
        "name": "C — Cinematic Warm",
        "subtitle": "Lightroom • warm charcoal + amber • filmic",
        "canvas": "#141210",
        "surface": "#1E1B18",
        "border": "#3A332C",
        "text_primary": "#F0E8DC",
        "text_secondary": "#9E9588",
        "accent": "#F5A623",
        "accent2": "#E85D3F",
        "accent_name": "amber",
        "accent2_name": "terracotta",
    }
}

for key, p in palettes.items():
    out = OUT_DIR / f"moodboard-{key.lower()}-{p['name'].split('—')[0].strip().lower().replace(' ','-')}.png"
    draw_moodboard(
        name=p["name"],
        subtitle=p["subtitle"],
        colors={"canvas":p["canvas"],"surface":p["surface"],"border":p["border"],"text_primary":p["text_primary"],"text_secondary":p["text_secondary"]},
        accent_name=p["accent_name"],
        accent_hex=p["accent"],
        accent2_name=p["accent2_name"],
        accent2_hex=p["accent2"],
        out_path=out,
        chosen=(key=="B")
    )

# Also create comparison strip
print("Moodboards done")
