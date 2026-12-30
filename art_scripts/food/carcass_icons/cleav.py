from draw import *; from draw import R, D
def cleaver():
    """A cleaver is all blade: one heavy plate, its spine running straight on from the handle, the long edge on the side that hits (upper left, like Mojang's axe).
    a runs along the handle, b across it. The hole near the tip hangs it on the table's hook, two rivets hold the grip."""
    im = Image.new("RGBA", (16, 16)); S, W = R["steel"], R["wood"]; px = lambda x, y, h: im.putpixel((x, y), tuple(bytes.fromhex(h[1:])) + (255,))
    blade = lambda a, b: -2 <= a <= 9 and 8 <= b <= 16 and not (a <= -2 and b < 10)
    for y in range(16):
        for x in range(16):
            a, b = x - y, x + y
            if blade(a, b):
                i = 6 if b <= 9 else 5 if b == 10 else 3 if b == 11 else 0 if b == 16 else 1 if b == 15 else 4
                if b in (12, 13, 14) and a in (2, 3, 4): i = 5                      # one broad glint across the plate
                if a >= 8 and b > 10: i = min(i, 2 if b < 14 else 0)               # the blunt end, turned from the light
                if a <= -1 and b > 10: i = min(i, 2)
                if (a, b) == (6, 12): i = 0
                px(x, y, S[i])
            elif 14 <= b <= 16 and -14 <= a < -2 and (a > -14 or b < 16):
                px(x, y, S[5] if b == 15 and a in (-5, -9) else W[{14: 4, 15: 3, 16: 0}[b]] if a > -13 else W[1 if b < 16 else 0])
    return im
D["cleaver"] = cleaver
