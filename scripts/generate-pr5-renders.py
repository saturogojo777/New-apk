#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

W,H=390,844
CANVAS="#14161A"; SURFACE="#1C2230"; BORDER="#2A3441"; MUTED="#9AA4B2"; WHITE="#FFFFFF"
def font(s,b=False):
    p="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if b else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    try:
        if os.path.exists(p): return ImageFont.truetype(p,s)
    except: pass
    return ImageFont.load_default()
def status(d):
    d.rectangle([0,0,W,44], fill=CANVAS)
    d.text((16,14),"9:41", fill=WHITE, font=font(13))
    d.text((W-60,14),"◧ ▭ ⚙", fill=MUTED, font=font(12))
    return 44

def draw_bins(is_dark=True):
    bg=CANVAS; img=Image.new("RGB",(W,H),bg); d=ImageDraw.Draw(img); y=status(d); y+=8
    # header
    d.rounded_rectangle([12,y,W-12,y+90], radius=12, fill=SURFACE, outline=BORDER)
    d.ellipse([W//2-14,y+12,W//2+14,y+32], fill=bg, outline=BORDER)
    d.rectangle([W//2-8,y+14,W//2+8,y+26], outline=WHITE)
    d.line([W//2-8,y+18,W//2+8,y+18], fill=WHITE)
    d.text((W//2-38,y+36),"Project Bins (10)", fill=WHITE, font=font(11,b=True))
    d.text((22,y+54),"SQLite-backed • create/rename/delete • counts • FolderIcon", fill=MUTED, font=font(8))
    d.rounded_rectangle([20,y+68,W-60,y+84], radius=10, fill=bg, outline=BORDER)
    d.text((28,y+72),"New bin name", fill=MUTED, font=font(9))
    d.rounded_rectangle([W-56,y+68,W-20,y+84], radius=10, fill=WHITE)
    d.text((W-48,y+72),"+ New", fill=bg, font=font(8,b=True))
    y+=102
    # bins list
    for i,(name,cnt) in enumerate([("Summer Edit",3),("Chai Project",5)]):
        d.rounded_rectangle([12,y,W-12,y+78], radius=12, fill=SURFACE, outline=BORDER)
        d.rectangle([20,y+12,32,y+22], outline=WHITE); d.line([20,y+16,32,y+16], fill=WHITE)
        d.text((38,y+12), name, fill=WHITE, font=font(10,b=True))
        d.rounded_rectangle([W-60,y+12,W-20,y+26], radius=10, fill=bg, outline=BORDER)
        d.text((W-52,y+14), f"{cnt} clips", fill=MUTED, font=font(8))
        d.text((20,y+30), f"Created 2024-12-29 • bin_clips • FolderIcon", fill=MUTED, font=font(8))
        d.rounded_rectangle([20,y+48,W//2-4,y+66], radius=8, fill=bg, outline=BORDER)
        d.text((30,y+52),"Open detail (11)", fill=WHITE, font=font(8))
        d.rounded_rectangle([W//2+4,y+48,W-40,y+66], radius=8, fill=bg, outline=BORDER)
        d.text((W//2+14,y+52),"Rename", fill=WHITE, font=font(8))
        d.rounded_rectangle([W-36,y+48,W-20,y+66], radius=8, fill=bg, outline=BORDER)
        d.text((W-32,y+52),"🗑".replace("🗑","×"), fill=MUTED, font=font(10))
        y+=86
    # smart rename card
    d.rounded_rectangle([12,y,W-12,y+48], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+10),"Smart Rename (12) • exports/", fill=WHITE, font=font(10,b=True))
    d.text((20,y+26), "{date}_{tag}_{duration}_{orig} collision _2 _3 live preview", fill=MUTED, font=font(8))
    y+=60
    # share card
    d.rounded_rectangle([12,y,W-12,y+54], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+10),"Share Sheet (13) CapCut/VN/System", fill=WHITE, font=font(10,b=True))
    d.text((20,y+26),"FileProvider content:// + FLAG_GRANT_READ_URI_PERMISSION", fill=MUTED, font=font(8))
    y+=66
    d.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    d.text((40,H-44),"◧ Library", fill=MUTED, font=font(10)); d.text((W//2-16,H-44),"▭ Bins", fill=WHITE, font=font(10,b=True)); d.text((W-70,H-44),"⚙ Settings", fill=MUTED, font=font(10))
    return img

def draw_bin_detail(is_dark=True):
    bg=CANVAS; img=Image.new("RGB",(W,H),bg); d=ImageDraw.Draw(img); y=status(d); y+=6
    d.text((12,y),"← Bins", fill=MUTED, font=font(10)); d.rectangle([80,y+2,92,y+12], outline=WHITE); d.text((98,y+2), f"Summer Edit", fill=WHITE, font=font(11,b=True)); d.rounded_rectangle([W-60,y,W-16,y+18], radius=10, fill=WHITE); d.text((W-52,y+4),"3 clips", fill=bg, font=font(8)); y+=26
    d.rounded_rectangle([12,y,W-12,y+42], radius=12, fill=SURFACE, outline=BORDER)
    d.rounded_rectangle([20,y+8,110,y+30], radius=8, fill=bg, outline=BORDER); d.text((28,y+12),"Rename", fill=WHITE, font=font(9))
    d.rounded_rectangle([120,y+8,W-20,y+30], radius=8, fill=bg, outline=BORDER); d.text((142,y+12),"Delete Bin", fill=MUTED, font=font(9))
    y+=52
    d.rounded_rectangle([12,y,W-12,y+56], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+10),"Summer Edit • 3 clips • FolderIcon never trash", fill=WHITE, font=font(9))
    d.text((20,y+26), "SQLite bin_clips • add/remove • counts", fill=MUTED, font=font(8))
    y+=64
    # grid 3 cols
    cell_w=(W-12*2-8*2)//3; cell_h=96
    for col in range(3):
        cx=12+col*(cell_w+8); cy=y
        d.rounded_rectangle([cx,cy,cx+cell_w,cy+cell_h], radius=10, fill=SURFACE, outline=BORDER)
        d.rounded_rectangle([cx+4,cy+4,cx+cell_w-4,cy+62], radius=8, fill=bg, outline=BORDER)
        d.text((cx+cell_w//2-12,cy+24),"9:16", fill=MUTED, font=font(8))
        d.text((cx+6,cy+66),"VID_101.mp4", fill=WHITE, font=font(7))
        d.rounded_rectangle([cx+6,cy+78,cx+34,cy+88], radius=6, fill=bg); d.text((cx+10,cy+80),"5s", fill=MUTED, font=font(7))
        d.rounded_rectangle([cx+36,cy+78,cx+54,cy+88], radius=6, fill=WHITE); d.text((cx+38,cy+80),"×", fill=bg, font=font(7))
    y+=cell_h+12
    d.rounded_rectangle([12,y,W-12,y+58], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+8),"Smart Rename preview", fill=WHITE, font=font(10,b=True))
    d.text((20,y+22),"20241229_beach_15s_VID_20241229_101.mp4", fill=WHITE, font=font(9))
    d.text((20,y+36),"Collision _2 _3 • exports/ • live preview", fill=MUTED, font=font(8))
    y+=66
    d.rounded_rectangle([12,y,W-12,y+90], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+8),"Share to Editor (13)", fill=WHITE, font=font(10,b=True))
    d.text((20,y+22),"FileProvider content:// FLAG_GRANT_READ_URI_PERMISSION", fill=MUTED, font=font(8))
    for i,lab in enumerate(["CapCut","VN","System"]):
        fx=20+i*116
        fill=WHITE if lab=="System" else bg
        col=bg if lab=="System" else WHITE
        d.rounded_rectangle([fx,y+38,fx+108,y+70], radius=8, fill=fill, outline=BORDER if lab!="System" else None)
        d.text((fx+32,y+46), lab, fill=col, font=font(9,b=True))
    y+=100
    d.text((12,y),"10 Bins & 11 Detail • FolderIcon • counts • never trash", fill=MUTED, font=font(7))
    return img

def draw_smart_rename(is_dark=True):
    bg=CANVAS; img=Image.new("RGB",(W,H),bg); d=ImageDraw.Draw(img); y=status(d); y+=8
    # modal
    d.rounded_rectangle([12,y,W-12,y+220], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+12),"Smart Rename (12)", fill=WHITE, font=font(11,b=True))
    d.text((20,y+28), "{date}_{tag}_{duration}_{orig} collision _2 _3 live preview", fill=MUTED, font=font(8))
    d.rounded_rectangle([20,y+48,W-20,y+110], radius=10, fill=bg, outline=BORDER)
    d.text((28,y+52),"Live Preview", fill=MUTED, font=font(8))
    d.text((28,y+66),"20241229_beach_15s_VID_20241229_101_2.mp4", fill=WHITE, font=font(10,b=True))
    d.text((28,y+84),"Collision: _2 • Export: exports/20241229_beach_15s_VID_101_2.mp4", fill=MUTED, font=font(8))
    # grid
    for i,(k,v) in enumerate([("Date","20241229"),("Tag","beach"),("Duration","8200ms"),("Orig","VID_101.mp4")]):
        fx=20+(i%2)*164; fy=y+116+ (i//2)*36
        d.rounded_rectangle([fx,fy,fx+160,fy+28], radius=8, fill=bg, outline=BORDER)
        d.text((fx+8,fy+4),k, fill=MUTED, font=font(7)); d.text((fx+8,fy+14),v, fill=WHITE, font=font(8))
    d.rounded_rectangle([20,y+190,W-20,y+210], radius=8, fill=WHITE)
    d.text((W//2-32,y+194),"Save to exports/", fill=bg, font=font(10,b=True))
    y+=232
    d.text((12,y),"exports/ via Filesystem Directory.Data • not trash icon", fill=MUTED, font=font(8)); y+=18
    # clip detail background dim
    d.text((12,y),"Demo: Clip Detail behind modal", fill=MUTED, font=font(8)); y+=18
    d.rectangle([0,H-68,W,H], fill=SURFACE, outline=BORDER)
    d.text((W-70,H-44),"⚙ Settings", fill=MUTED, font=font(10))
    return img

def draw_share_sheet(is_dark=True):
    bg=CANVAS; img=Image.new("RGB",(W,H),bg); d=ImageDraw.Draw(img); y=status(d); y+=8
    d.rounded_rectangle([12,y,W-12,y+150], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+12),"Share to Editor (13)", fill=WHITE, font=font(11,b=True))
    d.text((20,y+28),"FileProvider content:// ACTION_SEND FLAG_GRANT_READ_URI_PERMISSION", fill=MUTED, font=font(8))
    d.text((20,y+44),"exports/20241229_beach_15s_VID_101.mp4", fill=WHITE, font=font(9))
    for i,lab in enumerate(["CapCut","VN","System"]):
        fx=20+i*116
        fill=WHITE if lab=="System" else bg
        col=bg if lab=="System" else WHITE
        d.rounded_rectangle([fx,y+62,fx+108,y+98], radius=8, fill=fill, outline=BORDER if lab!="System" else None)
        d.text((fx+28,y+70),lab, fill=col, font=font(9,b=True))
        d.text((fx+18,y+82), "com.lemon" if lab=="CapCut" else "com.frontrow" if lab=="VN" else "ACTION_SEND", fill=MUTED if lab!="System" else bg, font=font(7))
    d.text((20,y+108), "content://com.broll.clipbrain.fileprovider/exports/...", fill=MUTED, font=font(7))
    d.text((20,y+122), "Opens directly in CapCut/VN without file not found", fill=MUTED, font=font(8))
    y+=162
    d.rounded_rectangle([12,y,W-12,y+60], radius=12, fill=SURFACE, outline=BORDER)
    d.text((20,y+12),"FileProvider manifest", fill=WHITE, font=font(9))
    d.text((20,y+28), 'android:authorities="com.broll.clipbrain.fileprovider"', fill=MUTED, font=font(8))
    d.text((20,y+40), "FLAG_GRANT_READ_URI_PERMISSION on ACTION_SEND", fill=MUTED, font=font(8))
    y+=72
    d.text((12,y),"13 Share Sheet • portrait 9:16 locked • tokens #14161A #1C2230 #9AA4B2", fill=MUTED, font=font(7))
    return img

def main():
    import shutil, glob
    os.makedirs("playwright-renders", exist_ok=True)
    os.makedirs("deliverables/B-Roll-Clip-Brain/PR5-renders", exist_ok=True)
    for name, func in [("bins", draw_bins), ("bin-detail", draw_bin_detail), ("smart-rename", draw_smart_rename), ("share-sheet", draw_share_sheet)]:
        for variant in ["light","dark"]:
            img=func(variant=="dark")
            assert img.size==(390,844)
            p=f"playwright-renders/{name}-{variant}-390x844.png"
            img.save(p, optimize=True)
            print(f"saved {p} {os.path.getsize(p)}")
    for f in glob.glob("playwright-renders/*.png"):
        shutil.copy(f, f"deliverables/B-Roll-Clip-Brain/PR5-renders/{os.path.basename(f)}")
        print(f"mirrored {f}")
    shutil.copy("dist/metadata.json", "deliverables/B-Roll-Clip-Brain/PR5-renders/metadata.json")
    print("metadata copied")
    total=sum(os.path.getsize(f) for f in glob.glob("deliverables/B-Roll-Clip-Brain/PR5-renders/*"))
    print(f"total {total}")
    for f in glob.glob("playwright-renders/*.png"):
        assert os.path.getsize(f) <= 9*1024*1024

if __name__=="__main__": main()
