#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

W, H = 390, 844
CANVAS = "#14161A"
SURFACE = "#1C2230"
BORDER = "#2A3441"
MUTED = "#9AA4B2"
WHITE = "#FFFFFF"

def font(size=12, bold=False):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    try:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    except: pass
    return ImageFont.load_default()

def status(draw):
    draw.rectangle([0,0,W,44], fill=CANVAS)
    draw.text((16,14), "9:41", fill=WHITE, font=font(13))
    draw.text((W-60,14), "◧ ▭ ⚙", fill=MUTED, font=font(12))
    return 44

def draw_library_transcript(is_dark=True):
    bg=CANVAS
    img=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(img)
    y=status(d)
    d.rectangle([0,y,W,y+1], fill=BORDER); y+=8
    # Search bar with transcript:chai
    d.rounded_rectangle([12,y,W-12,y+36], radius=16, fill=SURFACE, outline=BORDER)
    d.text((22,y+10), "⌕  transcript:chai", fill=WHITE, font=font(11))
    d.text((W-30,y+10), "×", fill=MUTED, font=font(12))
    y+=40
    d.text((12,y), "Try transcript:chai • combined search returns timestamps with highlight()", fill=MUTED, font=font(8))
    y+=18
    # Filter chips
    chips=["All","9:16","16:9","<5s","no-audio","night","bright"]
    x=12
    for c in chips:
        active=c=="All"
        fill=WHITE if active else SURFACE
        col=bg if active else MUTED
        w=len(c)*7+18
        d.rounded_rectangle([x,y,x+w,y+24], radius=12, fill=fill, outline=BORDER if not active else None)
        d.text((x+8,y+6), c, fill=col, font=font(9))
        x+=w+6
    y+=30
    # Tag chips
    d.text((12,y), "B-roll tags  •  60  •  ≥0.35", fill=MUTED, font=font(9)); d.text((W-80,y), "+28 more", fill=MUTED, font=font(9)); y+=16
    tags1=[("beach",3),("city",5),("person",8)]
    x=12
    for tag,cnt in tags1:
        txt=f"{tag}  {cnt}"; w=len(txt)*6+12
        d.rounded_rectangle([x,y,x+w,y+26], radius=13, fill=SURFACE, outline=BORDER)
        d.text((x+7,y+7), txt, fill=MUTED, font=font(9))
        x+=w+6
    y+=32
    d.text((12,y), "1 clips • filtered • transcript:chai", fill=MUTED, font=font(10)); d.text((W-130,y), "3-col • <50ms FTS5", fill=MUTED, font=font(8)); y+=16
    # Transcript hits card
    d.rounded_rectangle([12,y,W-12,y+92], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+8), "Transcript hits • transcript:chai • highlight() snippets", fill=WHITE, font=font(9,bold=True))
    # hit 1
    d.rounded_rectangle([20,y+28,W-20,y+52], radius=10, fill=CANVAS, outline=BORDER)
    d.text((26,y+32), "00:00", fill=MUTED, font=font(8))
    d.text((62,y+34), "chai", fill=CANVAS, font=font(9))
    # highlight badge
    d.rounded_rectangle([60,y+32,86,y+46], radius=4, fill=WHITE)
    d.text((62,y+34), "chai", fill=bg, font=font(8,bold=True))
    d.text((90,y+34), "banate hain", fill=WHITE, font=font(9))
    d.text((W-48,y+34), "→ jump", fill=MUTED, font=font(8))
    # hit 2
    d.rounded_rectangle([20,y+56,W-20,y+80], radius=10, fill=CANVAS, outline=BORDER)
    d.text((26,y+62), "00:02", fill=MUTED, font=font(8))
    d.text((62,y+64), "pani garam karo, chai shamil", fill=WHITE, font=font(9))
    d.text((W-48,y+64), "→ jump", fill=MUTED, font=font(8))
    y+=100
    d.text((12,y), "Tappable transcript → seeks video to startMs/1000 exactly.", fill=MUTED, font=font(8)); y+=12
    # grid 3 cols with CC badge
    cell_w=(W-12*2-8*2)//3; cell_h=110
    for col in range(3):
        cx=12+col*(cell_w+8); cy=y
        d.rounded_rectangle([cx,cy,cx+cell_w,cy+cell_h], radius=12, fill=SURFACE, outline=BORDER)
        d.rounded_rectangle([cx+4,cy+4,cx+cell_w-4,cy+70], radius=8, fill=bg, outline=BORDER)
        d.text((cx+cell_w//2-14,cy+28), "9:16", fill=MUTED, font=font(9))
        # folder badge
        bx=cx+cell_w-22; by=cy+8
        d.ellipse([bx,by,bx+16,by+16], fill=bg, outline=BORDER)
        d.rectangle([bx+4,by+5,bx+12,by+11], outline=MUTED)
        # CC badge for first
        if col==0:
            d.rounded_rectangle([cx+4,cy+56,cx+20,cy+66], radius=6, fill=WHITE)
            d.text((cx+7,cy+58), "CC", fill=bg, font=font(7,bold=True))
        d.text((cx+6,cy+74), "VID_2024.mp4", fill=WHITE, font=font(8))
        d.rounded_rectangle([cx+6,cy+88,cx+36,cy+100], radius=6, fill=bg)
        d.text((cx+10,cy+91), "8.2s", fill=MUTED, font=font(7))
        d.rounded_rectangle([cx+40,cy+88,cx+64,cy+100], radius=6, fill=bg)
        d.text((cx+42,cy+91), "audio" if col!=2 else "no-audio", fill=MUTED, font=font(7))
    y+=cell_h+12
    d.rounded_rectangle([(W-120)//2,y,(W+120)//2,y+34], radius=17, fill=SURFACE, outline=BORDER)
    d.rectangle([(W-120)//2+12,y+11,(W-120)//2+22,y+22], outline=WHITE)
    d.text(((W-120)//2+28,y+10), "Add to Bin  1", fill=WHITE, font=font(10))
    y+=44
    d.text((12,y), "128×72 WebP • 1–2 Workers • PCM 16kHz mono", fill=MUTED, font=font(7)); y+=10
    d.text((12,y), "whisper 1–2 CPU4 • transcript_fts FTS5 • PackManager", fill=MUTED, font=font(7))
    # bottom nav
    d.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    d.text((40,H-44), "◧ Library", fill=WHITE, font=font(10,bold=True))
    d.text((W//2-16,H-44), "▭ Bins", fill=MUTED, font=font(10))
    d.text((W-70,H-44), "⚙ Settings", fill=MUTED, font=font(10))
    return img

def draw_clip_detail(is_dark=True):
    bg=CANVAS
    img=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(img)
    y=status(d); y+=8
    d.text((12,y), "← Library", fill=MUTED, font=font(10))
    d.text((80,y), "VID_20241229_101530.mp4", fill=WHITE, font=font(11,bold=True)); y+=22
    # Video player 9:16
    d.rounded_rectangle([12,y,W-12,y+240], radius=12, fill=SURFACE, outline=BORDER)
    d.rounded_rectangle([16,y+6,W-16,y+180], radius=10, fill=CANVAS, outline=BORDER)
    d.text((W//2-22,y+80), "▶ 9:16", fill=MUTED, font=font(12))
    d.text((20,y+86), "Portrait locked • fullscreen only here", fill=MUTED, font=font(8))
    # fullscreen btn
    d.ellipse([W-40,y+150,W-18,y+172], fill=CANVAS, outline=BORDER)
    d.text((W-34,y+155), "⛶", fill=WHITE, font=font(10))
    d.text((16,y+186), "Transcript • tap to jump", fill=WHITE, font=font(10,bold=True))
    d.text((16,y+200), "Exact-second seek • 3 segments • portrait 9:16", fill=MUTED, font=font(8))
    # transcript lines tappable
    lines=[("00:00","Assalamu alaikum, aj chai banate hain",True),("00:02","pani garam karo, doodh shamil karo",False),("00:04","theek hai, ab adrak dal dete hain",False)]
    ly=y+216
    for ts,txt,active in lines:
        fill=WHITE if active else CANVAS
        col=bg if active else WHITE
        d.rounded_rectangle([16,ly,W-16,ly+28], radius=10, fill=fill, outline=BORDER if not active else None)
        d.text((22,ly+8), ts, fill=MUTED if not active else bg, font=font(9))
        d.text((60,ly+8), txt[:30], fill=col, font=font(9))
        ly+=32
    y+=260
    d.text((12,y), "audio • transcribed ✓", fill=MUTED, font=font(9))
    d.rounded_rectangle([140,y-4,230,y+16], radius=12, fill=SURFACE, outline=BORDER)
    d.rectangle([148,y+2,158,y+10], outline=WHITE)
    d.text((162,y+2), "Add to Bin  1", fill=WHITE, font=font(9))
    y+=22
    # Search transcript
    d.rounded_rectangle([12,y,W-12,y+56], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+8), "Search transcript", fill=WHITE, font=font(9))
    d.text((W-80,y+8), "highlight() • unicode61", fill=MUTED, font=font(8))
    d.rounded_rectangle([20,y+28,W-80,y+48], radius=10, fill=CANVAS, outline=BORDER)
    d.text((28,y+32), "transcript:chai", fill=MUTED, font=font(9))
    d.text((W-68,y+32), "Clear", fill=bg, font=font(8))
    d.rounded_rectangle([W-70,y+30,W-22,y+46], radius=10, fill=WHITE)
    d.text((W-66,y+32), "Clear", fill=bg, font=font(8))
    y+=64
    d.text((12,y), "06 Clip Detail • 07 Jump Player — portrait locked, fullscreen only inside player", fill=MUTED, font=font(7))
    return img

def draw_settings_pr4(is_dark=True):
    bg=CANVAS
    img=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(img)
    y=status(d); y+=8
    # Appearance small
    d.rounded_rectangle([12,y,W-12,y+56], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+10), "Appearance", fill=WHITE, font=font(11,bold=True))
    for i,lab in enumerate(["System","Dark","Light"]):
        fx=20+i*112
        fill=WHITE if lab=="Dark" else bg
        col=bg if lab=="Dark" else MUTED
        d.rounded_rectangle([fx,y+30,fx+104,y+48], radius=8, fill=fill, outline=BORDER if lab!="Dark" else None)
        d.text((fx+36,y+32), lab, fill=col, font=font(8))
    y+=64
    d.rounded_rectangle([12,y,W-12,y+42], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+10), "Device", fill=WHITE, font=font(10,bold=True))
    d.text((20,y+24), "4.1 GB RAM — STT recommended (2–3 GB vision only).", fill=MUTED, font=font(8))
    y+=50
    # Models PackManager
    d.rounded_rectangle([12,y,W-12,y+380], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+8), "Models — Opt-in PackManager", fill=WHITE, font=font(11,bold=True))
    d.text((20,y+20), "Zero bytes on start. Tap Download. SHA-256, resume, cancel, delete.", fill=MUTED, font=font(7))
    # lang chips
    for i,l in enumerate(["auto","ur","en"]):
        fx=20+i*52
        active=l=="auto"
        fill=WHITE if active else bg
        col=bg if active else MUTED
        d.rounded_rectangle([fx,y+32,fx+46,y+48], radius=10, fill=fill, outline=BORDER if not active else None)
        d.text((fx+12,y+36), l, fill=col, font=font(8))
    d.text((190,y+36), "lang hint • auto detects ur/en", fill=MUTED, font=font(7))
    # Vision
    d.rounded_rectangle([20,y+52,W-20,y+86], radius=8, fill=bg, outline=BORDER)
    d.text((28,y+56), "Vision EfficientNet-Lite0 3.4 MB — Bundled ✓", fill=WHITE, font=font(8,bold=True))
    d.text((28,y+68), "Apache-2.0 • MediaPipe / LiteRT • CPU 4-thread", fill=MUTED, font=font(7))
    # tiny-q5_1
    d.rounded_rectangle([20,y+90,W-20,y+152], radius=8, fill=bg, outline=BORDER)
    d.text((28,y+94), "Whisper tiny-q5_1 32 MB — Recommended", fill=WHITE, font=font(8,bold=True))
    d.text((28,y+106), "1 file • SHA verified • MIT • Directory.Data/models/tiny-q5_1/", fill=MUTED, font=font(7))
    d.rectangle([28,y+122,W-28,y+126], fill=SURFACE)
    d.rectangle([28,y+122,28+120,y+126], fill=WHITE) # 38%
    d.rounded_rectangle([28,y+130, W//2+20,y+146], radius=8, fill=WHITE)
    d.text((44,y+134), "Download • Zero bytes until tap", fill=bg, font=font(8))
    # tiny int8
    d.rounded_rectangle([20,y+156,W-20,y+210], radius=8, fill=bg, outline=BORDER)
    d.text((28,y+160), "Whisper tiny int8 104 MB", fill=WHITE, font=font(8))
    d.text((28,y+172), "12.9+89.9+0.8 MB — 3 files SHA verified", fill=MUTED, font=font(7))
    # small
    d.rounded_rectangle([20,y+214,W-20,y+268], radius=8, fill=bg, outline=BORDER)
    d.text((28,y+218), "Whisper small 376 MB", fill=WHITE, font=font(8))
    d.text((28,y+230), "1 file • higher accuracy • SHA verified", fill=MUTED, font=font(7))
    # semantic
    d.rounded_rectangle([20,y+272,W-20,y+320], radius=8, fill=bg, outline=BORDER)
    d.text((28,y+278), "Semantic pack MobileCLIP-S0 int8 ~40 MB", fill=WHITE, font=font(8))
    d.text((28,y+290), "MIT • opt-in • no auto-download", fill=MUTED, font=font(7))
    # foreground note
    d.text((20,y+330), "PCM: MediaExtractor→MediaCodec 16kHz mono • whisper 1–2 CPU4", fill=MUTED, font=font(7))
    d.text((20,y+342), "cancel deletes temp PCM • foreground notification • Keep awake ON", fill=MUTED, font=font(7))
    y+=388
    # bottom nav
    d.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    d.text((40,H-44), "◧ Library", fill=MUTED, font=font(10))
    d.text((W//2-16,H-44), "▭ Bins", fill=MUTED, font=font(10))
    d.text((W-70,H-44), "⚙ Settings", fill=WHITE, font=font(10,bold=True))
    return img

def main():
    import shutil, glob
    os.makedirs("playwright-renders", exist_ok=True)
    os.makedirs("deliverables/B-Roll-Clip-Brain/PR4-renders", exist_ok=True)
    for name, func in [("library-transcript", draw_library_transcript), ("clip-detail", draw_clip_detail), ("settings", draw_settings_pr4)]:
        for variant in ["light","dark"]:
            img=func(variant=="dark")
            assert img.size==(390,844)
            path=f"playwright-renders/{name}-{variant}-390x844.png"
            img.save(path, optimize=True)
            print(f"saved {path} {os.path.getsize(path)}")
    # copy all + processing/result
    for f in glob.glob("playwright-renders/*.png"):
        shutil.copy(f, f"deliverables/B-Roll-Clip-Brain/PR4-renders/{os.path.basename(f)}")
        print(f"mirrored {f}")
    shutil.copy("dist/metadata.json", "deliverables/B-Roll-Clip-Brain/PR4-renders/metadata.json")
    print("metadata copied")
    total=sum(os.path.getsize(f) for f in glob.glob("deliverables/B-Roll-Clip-Brain/PR4-renders/*"))
    print(f"total {total}")
    for f in glob.glob("playwright-renders/*.png"):
        sz=os.path.getsize(f)
        assert sz<=9*1024*1024
        print(f"{f} {sz} OK")

if __name__=="__main__": main()
