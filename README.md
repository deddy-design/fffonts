# FFFonts

Create an OpenType font from handwriting samples. Draw letters or import a photo, preview the result, adjust the style, and export an OTF file.

## Run locally

From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 8047 --bind 127.0.0.1
```

Open [FFFonts](http://127.0.0.1:8047/). No build step is required.

The app loads three regular presets in background workers on supported browsers. Additional weights are generated on demand.

## Credits

- [opentype.js](https://github.com/opentypejs/opentype.js) v1.3.4 is bundled under the [MIT license](opentype.LICENSE).
- Hershey lettering data in `hershey.js` derives from the work of Dr. A. V. Hershey, U.S. National Bureau of Standards, via hersheytext.
