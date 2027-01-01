"""Generate original SONORA launcher, PWA and splash artwork with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / 'android/app/src/main/res'
GOLD = '#F4C97A'
AMBER = '#E8A84B'
MINT = '#5CC8A0'
DARK = '#08090C'
PANEL = '#101218'


def font(size: int):
    for candidate in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf']:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def artwork(size: int, foreground=False):
    image = Image.new('RGBA', (size, size), (0, 0, 0, 0) if foreground else DARK)
    draw = ImageDraw.Draw(image)
    margin = int(size * .105)
    radius = int(size * .21)
    if not foreground:
        draw.rounded_rectangle([margin, margin, size-margin, size-margin], radius=radius, fill=PANEL, outline=AMBER, width=max(1, size//90))
    else:
        margin = int(size * .20)
    left, right = int(size*.25), int(size*.75)
    top, bottom = int(size*.28), int(size*.72)
    widths = max(2, int(size*.035))
    for i, (x, y1, y2) in enumerate([(left, .48, .62), (left+(right-left)/4, .28, .72), (left+(right-left)/2, .18, .82), (left+3*(right-left)/4, .36, .64), (right, .42, .58)]):
        color = MINT if i == 4 else GOLD
        draw.line([(x, size*y1), (x, size*y2)], fill=color, width=widths)
    if not foreground:
        draw.ellipse([size*.73, size*.15, size*.82, size*.24], fill=MINT)
    return image


def splash(width: int, height: int):
    image = Image.new('RGB', (width, height), DARK)
    draw = ImageDraw.Draw(image)
    icon_size = int(min(width, height) * .30)
    icon = artwork(icon_size)
    image.paste(icon, ((width-icon_size)//2, int(height*.25)), icon)
    label = 'SONORA'
    f = font(max(18, int(min(width, height)*.065)))
    box = draw.textbbox((0, 0), label, font=f)
    draw.text(((width-(box[2]-box[0]))/2, height*.61), label, font=f, fill=GOLD)
    tag = 'UNDERSTAND SOUND'
    small = font(max(10, int(min(width, height)*.022)))
    box = draw.textbbox((0, 0), tag, font=small)
    draw.text(((width-(box[2]-box[0]))/2, height*.70), tag, font=small, fill=MINT)
    return image


def save(image: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path)

for size in (192, 512):
    save(artwork(size), ROOT / f'public/icon-{size}.png')

for density, size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    folder = RES / f'mipmap-{density}'
    save(artwork(size), folder / 'ic_launcher.png')
    save(artwork(size), folder / 'ic_launcher_round.png')
    save(artwork(size, foreground=True), folder / 'ic_launcher_foreground.png')

port = {'mdpi':(320,480),'hdpi':(480,720),'xhdpi':(640,960),'xxhdpi':(960,1440),'xxxhdpi':(1280,1920)}
for density, (w,h) in port.items():
    save(splash(w,h), RES / f'drawable-port-{density}/splash.png')
    save(splash(h,w), RES / f'drawable-land-{density}/splash.png')
save(splash(480,320), RES / 'drawable/splash.png')
print('Generated SONORA PWA icons, Android launchers and splash screens.')
