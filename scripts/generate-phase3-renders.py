#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import pathlib
W,H=390,844
OUT=pathlib.Path("deliverables/B-Roll-Clip-Brain/phase3-renders")
OUT.mkdir(parents=True,exist_ok=True)
def font(sz,bold=False):
    p="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    try: return ImageFont.truetype(p,sz)
    except: return ImageFont.load_default()

def render_library(dark=True):
    bg="#0A0E14" if dark else "#F7F8FA"
    surface="#151D28" if dark else "#FFFFFF"
    border="#26344A" if dark else "#E2E8F0"
    text_p="#E6EDF5" if dark else "#0F172A"
    text_s="#8B98AF" if dark else "#64748B"
    cyan="#00E0FF" if dark else "#0095B6"
    magenta="#FF3B9A" if dark else "#DB2777"
    im=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(im)
    # sticky search pill
    d.rounded_rectangle([12,46,W-12,82], radius=20, fill=surface, outline=border)
    d.text((24,56), "⌕  Search spoken words, tags, or VID_", fill=text_s, font=font(8))
    d.text((24,68), "transcript:chai • clean truncated names", fill=text_s, font=font(6))
    # chips
    chips=["All","9:16","16:9","<5s","no-audio","night","bright"]
    x=12
    for i,c in enumerate(chips):
        active=(c=="All")
        fill=cyan if active else surface
        txt="#0A0E14" if active else text_s
        w=48 if c=="All" else 56
        d.rounded_rectangle([x,90,x+w,118], radius=14, fill=fill, outline=border if not active else None)
        d.text((x+8,98), c, fill=txt, font=font(7,True) if active else font(7))
        x+=w+6
    # grid 3-col crisp
    y=130
    for r in range(3):
        for c_idx in range(3):
            tx=12+c_idx*124
            ty=y+r*150
            d.rounded_rectangle([tx,ty,tx+118,ty+136], radius=12, fill=surface, outline=border)
            # thumb area 9:16
            d.rounded_rectangle([tx+2,ty+2,tx+116,ty+86], radius=8, fill=bg)
            # gradient scrim bottom
            d.rectangle([tx+2,ty+56,tx+116,ty+86], fill="#00000066")
            # magenta NEW only first
            if r==0 and c_idx==0:
                d.rounded_rectangle([tx+6,ty+6,tx+26,ty+16], radius=6, fill=magenta)
                d.text((tx+8,ty+7), "NEW", fill="#FFF", font=font(5))
                d.rounded_rectangle([tx+28,ty+6,tx+44,ty+16], radius=6, fill=magenta)
                d.text((tx+30,ty+7), "CC", fill="#FFF", font=font(5))
            # duration scrim
            d.rounded_rectangle([tx+70,ty+70,tx+110,ty+82], radius=6, fill="#000000AA")
            d.text((tx+74,ty+72), "00:12", fill="#FFF", font=font(6))
            d.text((tx+6,ty+92), "VID_20261229_0847.mp4", fill=text_p, font=font(7))
            d.text((tx+6,ty+108), "00:12 • beach", fill=text_s, font=font(6))
            d.text((tx+6,ty+120), "11M • 1080p", fill=text_s, font=font(6))
    # FAB cyan studio
    d.ellipse([W-62,H-140,W-12,H-90], fill=cyan, outline="#00B8D1")
    d.text((W-38,H-118), "+", fill="#0A0E14", font=font(14,True), anchor="mm")
    # bottom nav
    d.rectangle([0,H-52,W,H], fill=surface)
    d.line([0,H-52,W,H-52], fill=border)
    for i,lbl in enumerate(["Library","Bins","Settings"]):
        x= W//3*i + 20
        active=(lbl=="Library")
        col=cyan if active else text_s
        d.text((x+30, H-36), "▭" if lbl!="Library" else "◧", fill=col, font=font(10))
        d.text((x+18, H-20), lbl, fill=col, font=font(7,True) if active else font(7))
        if active:
            d.rounded_rectangle([x+28, H-10, x+52, H-6], radius=2, fill=cyan)
    d.text((10,H-16), "Library • 3-col virtualized • pull-to-refresh", fill=text_s, font=font(6))
    out=OUT / f"library-{'dark' if dark else 'light'}.png"
    im.save(out,"PNG",optimize=True)
    print(out, out.stat().st_size)

def render_bins(dark=True):
    bg="#0A0E14" if dark else "#F7F8FA"
    surface="#151D28" if dark else "#FFFFFF"
    border="#26344A" if dark else "#E2E8F0"
    text_p="#E6EDF5" if dark else "#0F172A"
    text_s="#8B98AF" if dark else "#64748B"
    cyan="#00E0FF" if dark else "#0095B6"
    im=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(im)
    d.rounded_rectangle([12,46,W-12,110], radius=14, fill=surface, outline=border)
    d.text((22,56), "▭  Project Bins", fill=text_p, font=font(10,True))
    d.text((22,72), "2-col studio • FolderIcon never trash", fill=text_s, font=font(7))
    d.rounded_rectangle([22,86, W-60,108], radius=10, fill=bg, outline=border)
    d.text((28,92), "New bin name", fill=text_s, font=font(7))
    d.rounded_rectangle([W-52,86,W-22,108], radius=10, fill=cyan)
    d.text((W-44,92), "New", fill="#0A0E14", font=font(7,True))
    y=122
    for i,(name,cnt) in enumerate([("Beach",12),("Work",8),("Travel",24),("Summer",3)]):
        col= i%2
        row= i//2
        tx=12+col*185
        ty=y+row*130
        d.rounded_rectangle([tx,ty,tx+178,ty+118], radius=14, fill=surface, outline=border)
        # stacked preview strip
        for s in range(3):
            sx=tx+2+s*59
            d.rectangle([sx,ty+2,sx+58,ty+40], fill=bg, outline=border)
        d.text((tx+8,ty+48), name, fill=text_p, font=font(9,True))
        d.text((tx+8,ty+62), "12 clips • SQLite", fill=text_s, font=font(6))
        d.rounded_rectangle([tx+110,ty+72,tx+168,ty+90], radius=8, fill=bg, outline=border)
        d.text((tx+126,ty+76), "Open", fill=text_p, font=font(7))
        d.text((tx+150,ty+98), f"{cnt}", fill=text_s, font=font(7))
        # neutral border, not neon flood
        d.ellipse([tx+148,ty+98,tx+168,ty+112], fill=bg)
        d.text((tx+152,ty+100), str(cnt), fill=text_s, font=font(6))
    d.rectangle([0,H-52,W,H], fill=surface)
    d.line([0,H-52,W,H-52], fill=border)
    for i,lbl in enumerate(["Library","Bins","Settings"]):
        x= W//3*i + 20
        active=(lbl=="Bins")
        col=cyan if active else text_s
        d.text((x+30, H-36), "▭" if lbl!="Library" else "◧", fill=col, font=font(10))
        d.text((x+18, H-20), lbl, fill=col, font=font(7,True) if active else font(7))
        if active:
            d.rounded_rectangle([x+28, H-10, x+52, H-6], radius=2, fill=cyan)
    d.text((10,H-16), "Bins • 2-col • FolderIcon • hapticMedium on delete", fill=text_s, font=font(6))
    out=OUT / f"bins-{'dark' if dark else 'light'}.png"
    im.save(out,"PNG",optimize=True)
    print(out, out.stat().st_size)

for dark in [True,False]:
    render_library(dark)
    render_bins(dark)
print("done")
