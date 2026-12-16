# FFFonts

Create an OpenType font from handwriting samples. Draw letters or import a photo, preview the result, adjust the style, and export an OTF file.

## Run locally

From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 8047 --bind 127.0.0.1
```

Open [FFFonts](http://127.0.0.1:8047/). No build step is required.

The gallery uses small WOFF previews for Lunetta, Mallow, Rivet, Kobar and Tinta. Opening a family builds the full OpenType font on demand. The four Lockup studies use the same fonts as the downloads, including all six weights.

The optional Ballpointe preview of [Belmonte Ballpoint](https://typeheist.co/font/belmonte-ballpoint/) uses Typeheist’s Cursive and Print web fonts from `local-fonts/belmonte-cursive.woff2` and `local-fonts/belmonte-print.woff2`. Git and Vercel exclude this directory. The preview links to the foundry for licensing and does not generate downloads or weights.

After changing preset strokes or metrics, regenerate the gallery files in `previews/` with `TK.toWOFF(TK.toOTF(TK.build([], style, { preview: true }), style))` using each preset’s `presetStyle` in a browser.

## Credits

- [opentype.js](https://github.com/opentypejs/opentype.js) v1.3.4 is bundled under the [MIT license](opentype.LICENSE).
- Hershey lettering data in `hershey.js` derives from the work of Dr. A. V. Hershey, U.S. National Bureau of Standards, via hersheytext.
