from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

out = Path(__file__).resolve().parents[1] / 'build'
out.mkdir(exist_ok=True)
scale = 3
image = Image.new('RGB', (512 * scale, 512 * scale), '#10171a')
d = ImageDraw.Draw(image)
def polygon(points, fill):
    d.polygon([(round(x * scale), round(y * scale)) for x, y in points], fill=fill)
def rect(box, fill):
    d.rectangle(tuple(round(v * scale) for v in box), fill=fill)
def line(points, fill, width=1):
    d.line([(round(x * scale), round(y * scale)) for x, y in points], fill=fill, width=round(width * scale))

polygon([(42, 434), (470, 434), (512, 512), (0, 512)], '#513b31')
for x in range(-120, 650, 70):
    line([(256 + (x - 256) * .63, 434), (x, 512)], '#8a5b41', 2)
for y in [452, 480, 511]:
    line([(0, y), (512, y)], '#83553d', 2)
rect((69, 144, 443, 434), '#99805a')
rect((79, 154, 433, 424), '#b49a68')
polygon([(33, 157), (122, 86), (388, 86), (480, 157)], '#442d28')
for y in [105, 125, 145]:
    line([(116 - (y - 106) * 1.1, y), (395 + (y - 106) * 1.1, y)], '#704638', 4)
for x in range(100, 430, 30):
    line([(x, 94), (x - 15, 151)], '#2e2222', 2)
rect((137, 172, 376, 434), '#352720')
rect((151, 183, 361, 433), '#100f0e')
rect((154, 186, 248, 433), '#50372a')
rect((264, 186, 358, 433), '#3e2d25')
for x in [166, 186, 206, 226, 278, 298, 318, 338]:
    line([(x, 195), (x, 424)], '#684732', 2)
for y in [209, 314, 413]:
    rect((157, y, 245, y + 8), '#2c221d')
    rect((267, y, 354, y + 8), '#271f1a')
rect((238, 297, 245, 322), '#b79758')
rect((268, 297, 275, 322), '#a2834b')
# An uncertain silhouette in the narrow gap; the warm beam ends on the wood.
polygon([(250, 433), (251, 260), (255, 248), (261, 261), (263, 433)], '#242824')
glow = Image.new('RGBA', image.size)
g = ImageDraw.Draw(glow)
g.polygon([(439 * scale, 467 * scale), (202 * scale, 292 * scale), (197 * scale, 421 * scale)], fill=(237, 210, 144, 35))
glow = glow.filter(ImageFilter.GaussianBlur(6 * scale))
image = Image.alpha_composite(image.convert('RGBA'), glow)
d = ImageDraw.Draw(image)
polygon([(410, 466), (426, 445), (471, 477), (456, 499)], '#303b3b')
polygon([(407, 463), (421, 444), (432, 447), (414, 474)], '#b6ad8c')
image = image.resize((512, 512), Image.Resampling.LANCZOS)
image.save(out / 'uncle-bay-icon.png')
image.save(out / 'uncle-bay-icon.ico', sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print({'png': (out / 'uncle-bay-icon.png').stat().st_size, 'ico': (out / 'uncle-bay-icon.ico').stat().st_size})
