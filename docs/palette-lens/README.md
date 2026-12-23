# Palette lens

Find out why an image works. Drop in a painting, a screenshot or a photo and see:

- **Its palette**, with how much space each color takes.
- **The squint test:** the image in a few flat tones, to check whether it still reads without color.
- **Pairs you can read:** which of its colors can carry text on top of which others.
- **The CSS**, ready to copy.

![The observatory sample with its palette](docs/screenshot.png)

Open `index.html` in a browser. There is nothing to install, and your image never leaves the page.

## How it picks colors

Counting the most common pixels gives you six versions of the background. Two choices avoid that:

- Colors are compared in [OKLab](https://bottosson.github.io/posts/oklab/), where distance is close to what the eye sees, with extra weight on hue.
- Large areas count for less than their size, so a small accent like the lit dome keeps its place.

The same image always gives the same palette. Contrast follows the WCAG formula, with 4.5 as the minimum.

## How it is made

`lens.js` does the math and knows nothing about the page. `app.js` handles the image and the controls.

```bash
node --test
```

MIT license for the code. The sample illustration was made with Gemini. Fonts are under the SIL Open Font License, with their texts in `fonts/`.
