"""The Cleaver, John's favourite, third pass: same tool (one heavy plate, hole at the tip, two rivets, edge on the side that hits), only its mistakes fixed.
a = x - y runs along the handle, b = x + y across it; the handle's middle is b = 15, the line through the corner pixel."""
from PIL import Image
S = "#26282d #444851 #757a84 #9298a2 #b4bac3 #d5d9df #f7f9fb".split(); W = "#281c0a #493615 #5e4720 #73592c #896c3a".split()
def cleaver():
    im = Image.new("RGBA", (16, 16)); P = {(x, y) for x in range(16) for y in range(16)}; blade = {(x, y) for x, y in P if -3 <= x - y <= 8 and 8 <= x + y <= 16 and (x - y, x + y) not in ((8, 8),)}; grip = {(x, y) for x, y in P if -13 <= x - y < -3 and 14 <= x + y <= 16}
    put = lambda q, h: im.putpixel(q, tuple(bytes.fromhex(h[1:])) + (255,)); full = blade | grip
    for x, y in blade:
        a, b = x - y, x + y; open_ = lambda dx, dy: (x + dx, y + dy) not in full
        if open_(1, 0) or open_(0, 1): h = S[0]                                         # the shadow side
        elif open_(-1, 0) or open_(0, -1): h = S[1]                                     # the light side has an outline too now, so the edge shows on white
        elif (a, b) == (5, 13): h = S[0]                                                # the hole it hangs by, with plate all round it
        elif b <= 10: h = S[6]                                                          # the ground edge
        elif b == 11: h = S[3]                                                          # where the grinding stops
        else: h = S[5] if 0 <= a <= 3 else S[3] if a <= -2 else S[4]                                          # the plate, one glint
        put((x, y), h)
    for x, y in grip:
        a, b = x - y, x + y; put((x, y), W[{14: 3, 15: 2, 16: 0}[b]] if a > -13 else W[0])
        if b == 15 and a in (-7, -11): put((x, y), S[4])                                 # rivets: hand's breadth apart, through the middle of the grip
    return im
if __name__ == "__main__":
    import sys; im = cleaver(); im.save(sys.argv[1])
    for y in range(16): print("".join("." if im.getpixel((x, y))[3] < 10 else "0123456789abcdefg"[([*S, *W]).index("#%02x%02x%02x" % im.getpixel((x, y))[:3])] for x in range(16)))
