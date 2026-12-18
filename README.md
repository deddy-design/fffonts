# FFFonts

Create an OpenType font from handwriting samples. Draw letters or import a photo, preview the result, adjust the style, and export an OTF file.

## Run locally

From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 8047 --bind 127.0.0.1
```

Open [FFFonts](http://127.0.0.1:8047/). No build step is required.

The gallery uses WOFF previews for Rivet, Kobar and Tinta and builds their full OpenType fonts on demand. Runno is a hand-traced study based on the [Dx Burst specimens](https://www.behance.net/gallery/245318903/Dx-Burst-Free-to-Try-Font). Run `python3 tools/runno.py` with fonttools[woff] installed to rebuild its WOFF2 preview.

Ballpointe uses the same font selection on every host. Its [Belmonte Ballpoint](https://typeheist.co/font/belmonte-ballpoint/) preview requires both Typeheist files, `local-fonts/belmonte-cursive.woff2` and `local-fonts/belmonte-print.woff2`. Run `python tools/cursive.py` with Node.js, fontTools, Brotli and Shapely 2 installed to build `local-fonts/joined-belmonte-cursive.woff2` and refresh the Runno and Loose previews. Ballpointe preserves Belmonte’s ligatures and original kerning. Its three native lowercase drawings and two additional variations are selected using the following letter. The five-pair comparison disables ligatures to display each form independently. Cursive is the default for the cover, tester, and mockups. The Belmonte files are excluded from Git. Provide them separately for licensed deployments. If either file is unavailable, the site uses the bundled FFFonts design.

## Photo of a whole page

A photo with more than 40 marks opens in page mode. Write a pangram or a paragraph in print handwriting, as long as you like, and photograph the page.

1. **Detection.** `photo-scan.js` finds the marks and groups them into lines. Large photos are read again at up to 2800px so small letters keep their detail.
2. **Naming the letters.** The person types what the page says, or presses **Read with AI**. `page-read.js` then aligns that text with the ink in reading order (Needleman–Wunsch, scored by the on-device classifier). This step tolerates specks, merged letters and missed letters. Without any text, the classifier's guesses are used.
3. **Variants.** For each character the dialog keeps up to 5 of the writer's own crops: the most typical one first, then the most varied of the rest. Likely merges, fragments and misreads are dropped. People can leave any version out.
4. **Metrics.**
   - Each line gets a robust baseline and x-height fit, so every crop is placed on its own baseline at its real size.
   - Letter spacing, word spacing and the gap for each letter pair seen on the page are measured in x-heights.
   - The engine uses these for sidebearings, the space width and kerning. It also cycles through the real versions as contextual alternates (calt), up to 5 forms.
5. **Storage.** If a saved font would pass the 250,000-character record limit, extra versions are dropped, starting with the letters that have the most, rather than refusing the save.

Run `node tools/page_read_test.js` to check the alignment, line fitting, spacing and variant picking on a synthetic page.

### Read with AI

The photo stays on the device unless the person presses **Read with AI**. The text beside the button names where the photo strips go. The AI reads text only; it never draws letters. The page uses the first reader available:

- **As a Claude artifact.** The page uses the `sample` capability with images. Declare it as `capabilities: { sample: { images: true } }`. It uses the viewer's own Claude plan.
- **On Vercel.** `api/read.js` calls OpenAI's Responses API. Set the following:
  - `OPENAI_API_KEY` turns the reader on.
  - `OPENAI_READ_MODEL` picks the model. The default is `gpt-6-astra`.

  The function checks the request's origin and its size, and stores nothing. It has no rate limit of its own: anyone using the site can spend the key, so set a spending limit on it.
- **Elsewhere.** The button is hidden, and the person types the text instead.

After changing preset strokes or metrics, regenerate the gallery files in `previews/` with `TK.toWOFF(TK.toOTF(TK.build([], style, { preview: true }), style))` using each preset’s `presetStyle` in a browser.

## Credits

- [opentype.js](https://github.com/opentypejs/opentype.js) v1.3.4 is bundled under the [MIT license](opentype.LICENSE).
- Hershey lettering data in `hershey.js` derives from the work of Dr. A. V. Hershey, U.S. National Bureau of Standards, via hersheytext.
