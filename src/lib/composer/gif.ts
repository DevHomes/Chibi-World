/** GIF89a encoder with a shared 216-color RGB palette and 1-bit transparency. */
export class GifWriter {
  private bytes: number[] = [];
  constructor(private width: number, private height: number) {
    if (width < 1 || height < 1 || width > 65535 || height > 65535) throw new Error("Invalid GIF dimensions");
    this.ascii("GIF89a"); this.word(width); this.word(height);
    this.bytes.push(0xf7, 0, 0);
    // Index zero is transparent. Remaining entries are a 6x6x6 color cube.
    this.bytes.push(0, 0, 0);
    for (let r = 0; r < 6; r++) for (let g = 0; g < 6; g++) for (let b = 0; b < 6; b++)
      this.bytes.push(r * 51, g * 51, b * 51);
    for (let i = 217; i < 256; i++) this.bytes.push(0, 0, 0);
    this.bytes.push(0x21, 0xff, 11); this.ascii("NETSCAPE2.0");
    this.bytes.push(3, 1, 0, 0, 0);
  }
  private ascii(s: string) { for (const c of s) this.bytes.push(c.charCodeAt(0)); }
  private word(n: number) { this.bytes.push(n & 255, (n >> 8) & 255); }
  addFrame(rgba: Uint8ClampedArray, delayMs: number) {
    if (rgba.length !== this.width * this.height * 4) throw new Error("Invalid frame size");
    this.bytes.push(0x21, 0xf9, 4, 9);
    this.word(Math.max(1, Math.round(delayMs / 10)));
    this.bytes.push(0, 0, 0x2c); this.word(0); this.word(0);
    this.word(this.width); this.word(this.height); this.bytes.push(0, 8);
    const pixels = new Uint8Array(this.width * this.height);
    for (let i = 0, p = 0; p < pixels.length; i += 4, p++) {
      pixels[p] = rgba[i + 3] < 128 ? 0 : 1 + Math.round(rgba[i] / 51) * 36 + Math.round(rgba[i + 1] / 51) * 6 + Math.round(rgba[i + 2] / 51);
    }
    const packed: number[] = [];
    let bits = 0, count = 0;
    const write = (code: number, size: number) => {
      bits |= code << count; count += size;
      while (count >= 8) { packed.push(bits & 255); bits >>= 8; count -= 8; }
    };
    // Dictionary codes are capped below the 9-bit boundary and reset explicitly.
    let dictionary = new Map<number, number>(), next = 258;
    write(256, 9);
    let prefix = pixels[0];
    for (let i = 1; i < pixels.length; i++) {
      const value = pixels[i], key = prefix * 256 + value;
      const found = dictionary.get(key);
      if (found !== undefined) { prefix = found; continue; }
      write(prefix, 9);
      if (next < 510) dictionary.set(key, next++);
      else { write(256, 9); dictionary = new Map(); next = 258; }
      prefix = value;
    }
    write(prefix, 9); write(257, 9);
    if (count) packed.push(bits & 255);
    for (let i = 0; i < packed.length; i += 255) {
      const block = packed.slice(i, i + 255);
      this.bytes.push(block.length, ...block);
    }
    this.bytes.push(0);
  }
  finish() { this.bytes.push(0x3b); return new Blob([Uint8Array.from(this.bytes)], { type: "image/gif" }); }
}
