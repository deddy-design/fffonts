# FFFonts

Create an OpenType font from handwriting samples. Draw letters or import a photo, preview the result, adjust the style, and export an OTF file.

## Run locally

From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 8047 --bind 127.0.0.1
```

Open [FFFonts](http://127.0.0.1:8047/). No build step is required.

The gallery uses WOFF previews for Rivet, Kobar and Tinta and builds their full OpenType fonts on demand. Smooth is a hand-traced study based on the [Dx Burst specimens](https://www.behance.net/gallery/245318903/Dx-Burst-Free-to-Try-Font). Run `python3 tools/smooth.py` with fonttools[woff] installed to rebuild its WOFF2 preview.

Ballpointe uses the same font selection on every host. Its [Belmonte Ballpoint](https://typeheist.co/font/belmonte-ballpoint/) preview requires both Typeheist files, `local-fonts/belmonte-cursive.woff2` and `local-fonts/belmonte-print.woff2`. Run `python tools/cursive.py` with Node.js, fontTools, Brotli and Shapely 2 installed to build `local-fonts/joined-belmonte-cursive.woff2` and refresh the Smooth and Loose previews. Ballpointe preserves Belmonte’s ligatures and original kerning. Its three native lowercase drawings and two additional variations are selected using the following letter. The five-pair comparison disables ligatures to display each form independently. Cursive is the default for the cover, tester, and mockups. The Belmonte files are excluded from Git. Provide them separately for licensed deployments. If either file is unavailable, the site uses the bundled FFFonts design.

After changing preset strokes or metrics, regenerate the gallery files in `previews/` with `TK.toWOFF(TK.toOTF(TK.build([], style, { preview: true }), style))` using each preset’s `presetStyle` in a browser.

## Credits

- [opentype.js](https://github.com/opentypejs/opentype.js) v1.3.4 is bundled under the [MIT license](opentype.LICENSE).
- Hershey lettering data in `hershey.js` derives from the work of Dr. A. V. Hershey, U.S. National Bureau of Standards, via hersheytext.
