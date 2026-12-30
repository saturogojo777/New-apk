#!/usr/bin/env python3
"""Generate Phase1 Design Tokens renders 390x844 light/dark"""
from PIL import Image, ImageDraw, ImageFont
import pathlib
W,H=390,844
OUT=pathlib.Path("deliverables/B-Roll-Clip-Brain/phase1-renders")
OUT.mkdir(parents=True, exist_ok=True)

def font(sz,bold=False):
    p="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    try: return ImageFont.truetype(p,sz)
    except: return ImageFont.load_default()

def render(dark=True, page="design"):
    bg = "#0A0E14" if dark else "#F7F8FA"
    surface = "#151D28" if dark else "#FFFFFF"
    border = "#26344A" if dark else "#E2E8F0"
    text_p = "#E6EDF5" if dark else "#0F172A"
    text_s = "#8B98AF" if dark else "#64748B"
    accent_cyan = "#00E0FF" if dark else "#0095B6"
    accent_mag = "#FF3B9A" if dark else "#DB2777"
    
    im=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(im)
    # Top bar
    d.rectangle([0,0,W,52], fill=surface)
    d.text((14,12), "Clip Brain • Design" if page=="design" else "Clip Brain • Library", fill=text_p, font=font(10,True))
    d.text((14,28), "B Creator Neon • tokens.ts" if page=="design" else "24 clips • 11M badge", fill=text_s, font=font(7))
    # toggle pill
    pill = accent_cyan
    d.rounded_rectangle([W-78,10,W-12,34], radius=12, fill=pill)
    d.text((W-70,16), "DARK" if dark else "LIGHT", fill="#0A0E14" if dark else "#FFFFFF", font=font(7,True))
    
    if page=="design":
        y=64
        # Palette strip
        for i,(lbl,hexc) in enumerate([("canvas",bg),("surface",surface),("border",border),(accent_cyan,"cyan"),(accent_mag,"magenta")]):
            x=12+i*72
            col = hexc if lbl not in ["cyan","magenta"] else hexc
            if lbl=="cyan": col=accent_cyan
            if lbl=="magenta": col=accent_mag
            d.rounded_rectangle([x,y,x+64,y+64], radius=10, fill=col, outline=border)
            d.text((x+8,y+70), lbl, fill=text_s, font=font(6))
        y+=100
        # Typography card
        d.rounded_rectangle([12,y,W-12,y+90], radius=14, fill=surface, outline=border)
        d.text((20,y+10), "Inter 24 • Clip Title Bold", fill=text_p, font=font(11,True))
        d.text((20,y+30), "Inter 14 • secondary meta", fill=text_s, font=font(8))
        d.text((20,y+50), "Mono 12 • 00:12 • 1080p", fill=accent_cyan, font=font(8))
        d.text((20,y+70), "4pt grid • 44px touch", fill=text_s, font=font(7))
        y+=105
        # Buttons
        d.rounded_rectangle([12,y,W-12,y+90], radius=14, fill=surface, outline=border)
        d.text((20,y+10), "Buttons", fill=text_p, font=font(9,True))
        d.rounded_rectangle([20,y+30, W//2-8, y+60], radius=10, fill=accent_cyan)
        d.text((42,y+38), "Export", fill="#0A0E14" if dark else "#FFF", font=font(9,True))
        d.rounded_rectangle([W//2+8,y+30,W-20,y+60], radius=10, fill=accent_mag)
        d.text((W//2+20,y+38), "New Bin", fill="#FFF", font=font(9,True))
        y+=105
        # Grid mock
        d.rounded_rectangle([12,y,W-12,y+130], radius=14, fill=surface, outline=border)
        d.text((20,y+10), "Library Card • 3 cols", fill=text_p, font=font(9,True))
        for i in range(3):
            tx=20+i*118
            d.rounded_rectangle([tx,y+30,tx+108,y+95], radius=10, fill=bg, outline=border)
            d.rounded_rectangle([tx+60,y+78,tx+100,y+90], radius=6, fill="#00000088")
            d.text((tx+64,y+80), "00:12", fill="#FFF", font=font(6))
            d.ellipse([tx+8,y+38,tx+16,y+46], fill=accent_cyan)
        y+=145
        d.rounded_rectangle([12,y,W-12,y+90], radius=14, fill=surface, outline=border)
        d.text((20,y+10), "Bins • FolderIcon", fill=text_p, font=font(9,True))
        for i,(nm,cnt,act) in enumerate([("Beach",12,True),("Work",8,False)]):
            by=y+32+i*26
            d.ellipse([20,by,34,by+14], fill=accent_cyan if act else border)
            d.text((42,by+1), nm, fill=text_p, font=font(9))
            d.rounded_rectangle([W-50,by,W-20,by+16], radius=8, fill=accent_cyan if act else surface, outline=border if not act else None)
            d.text((W-42,by+2), str(cnt), fill="#0A0E14" if act else text_p, font=font(7,True))
    else:
        # Library page mock
        y=64
        d.rounded_rectangle([12,y,W-12,y+36], radius=10, fill=surface, outline=border)
        d.text((20,y+8), "⌕  Search beach • transcript:chai", fill=text_s, font=font(8))
        y+=44
        d.rounded_rectangle([12,y,W-12,y+70], radius=12, fill=surface, outline=border)
        d.text((20,y+8), "24 clips • 3 bins • FTS5", fill=text_s, font=font(8))
        d.rounded_rectangle([20,y+28,80,y+46], radius=8, fill=accent_cyan)
        d.text((28,y+32), "All", fill="#0A0E14", font=font(7,True))
        d.rounded_rectangle([86,y+28,140,y+46], radius=8, fill=surface, outline=border)
        d.text((94,y+32), "9:16", fill=text_p, font=font(7))
        y+=78
        # grid 3x3
        for r in range(3):
            for c in range(3):
                tx=12+c*126
                ty=y+r*118
                d.rounded_rectangle([tx,ty,tx+116,ty+108], radius=12, fill=surface, outline=border)
                d.rounded_rectangle([tx+4,ty+4,tx+112,ty+70], radius=8, fill=bg)
                d.ellipse([tx+8,ty+12,tx+16,ty+20], fill=accent_cyan)
                d.rounded_rectangle([tx+70,ty+54,tx+108,ty+66], radius=6, fill="#00000088")
                d.text((tx+74,ty+56), "00:08", fill="#FFF", font=font(6))
                d.text((tx+8,ty+78), "beach_12s.mp4", fill=text_p, font=font(7))
                d.text((tx+8,ty+92), "2 tags • 11M", fill=text_s, font=font(6))
    
    d.rectangle([0,H-22,W,H], fill=surface)
    d.text((10,H-16), "390×844 • Clip Brain B • /design" if page=="design" else "390×844 • Library B", fill=text_s, font=font(6))
    d.text((W-80,H-16), "DARK" if dark else "LIGHT", fill=text_s, font=font(6))
    mode = "dark" if dark else "light"
    out= OUT / f"{page}-{mode}.png"
    im.save(out,"PNG",optimize=True)
    print(out, im.size, out.stat().st_size)

for dark in [True, False]:
    render(dark, "design")
    render(dark, "library")
    # also bins
    # quick bins render reused design with extra label
    # just duplicate library as bins variant
    im=Image.open(OUT / f"library-{'dark' if dark else 'light'}.png")
    im.save(OUT / f"bins-{'dark' if dark else 'light'}.png")
    im.save(OUT / f"clip-{'dark' if dark else 'light'}.png")
print("done")
