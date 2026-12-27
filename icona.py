import struct, zlib
def color(x, y):
    if .455 < x < .545 and .6 < y < .74: return (212, 58, 28)
    if .3 < x < .7 and .47 < y < .74: return (255, 255, 255)
    if .24 < y < .5 and abs(x - .5) < (y - .24) * 1.12: return (255, 226, 189)
    return (71, 32, 75)
for n in (192, 512):
    files = bytearray()
    for j in range(n):
        files.append(0)
        for i in range(n):
            p = [color((i + a / 3) / n, (j + b / 3) / n) for a in range(3) for b in range(3)]
            files += bytes(sum(c[k] for c in p) // 9 for k in range(3))
    def tros(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(f'icona-{n}.png', 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + tros(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0)) + tros(b'IDAT', zlib.compress(bytes(files), 9)) + tros(b'IEND', b''))
