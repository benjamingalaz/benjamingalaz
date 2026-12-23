"use strict";
const $ = (id) => document.getElementById(id);
const view = $("view");
const ctx = view.getContext("2d", { willReadFrequently: true });
let original = null;
let squint = false;

function paint() {
  const shown = new ImageData(new Uint8ClampedArray(original.data), original.width, original.height);
  if (squint) Lens.values(shown.data, +$("steps").value);
  ctx.putImageData(shown, 0, 0);
  $("tn").textContent = $("steps").value;
}

function read() {
  const colors = Lens.palette(original.data, +$("count").value);
  $("cn").textContent = $("count").value;
  $("bar").innerHTML = colors.map((c) => `<i style="flex:${c.share};background:${Lens.hex(c.rgb)}"></i>`).join("");
  $("sw").innerHTML = colors.map((c) => {
    const h = Lens.hex(c.rgb), share = c.share * 100;
    return `<li><button data-hex="${h}" aria-label="Copy ${h}"><i style="background:${h}"></i><b>${h}</b><span class="muted">${share < 1 ? "under 1" : Math.round(share)}%</span></button></li>`;
  }).join("");
  const pairs = Lens.readable(colors).slice(0, 8);
  $("pairs").innerHTML = pairs.map((p) => `<li style="background:${Lens.hex(p.back.rgb)};color:${Lens.hex(p.text.rgb)}"><b>${p.ratio.toFixed(1)} to 1</b>${Lens.hex(p.text.rgb)} on ${Lens.hex(p.back.rgb)}</li>`).join("")
    || "<li>None. These colors are too close in lightness. Add one much lighter or darker.</li>";
  $("css").textContent = colors.length ? Lens.css(colors) : "";
}

async function load(source, message) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(source);
  } catch {
    $("note").textContent = "This browser cannot read that file as an image. Try a PNG, JPEG or WebP.";
    return;
  }
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  view.width = Math.max(1, Math.round(bitmap.width * scale));
  view.height = Math.max(1, Math.round(bitmap.height * scale));
  ctx.drawImage(bitmap, 0, 0, view.width, view.height);
  original = ctx.getImageData(0, 0, view.width, view.height);
  if (message) $("note").textContent = message;
  paint();
  read();
}

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    $("note").textContent = done;
  } catch {
    $("note").textContent = `Copying is blocked here. Select it by hand: ${text.length < 20 ? text : "the CSS is on the page"}`;
  }
}

const open = (file) => file && load(file, `${file.name}. It stays in this browser.`);
$("file").onchange = (e) => open(e.target.files[0]);
const drop = $("drop");
drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
drop.ondragleave = () => drop.classList.remove("over");
drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); open(e.dataTransfer.files[0]); };
addEventListener("paste", (e) => open([...e.clipboardData.files][0]));
$("squint").onclick = () => {
  squint = !squint;
  $("squint").setAttribute("aria-pressed", squint);
  $("squint").textContent = squint ? "Back to color" : "Squint test";
  $("tones").hidden = !squint;
  paint();
};
$("steps").oninput = paint;
$("count").oninput = read;
$("sw").onclick = (e) => { const b = e.target.closest("button"); if (b) copy(b.dataset.hex, `Copied ${b.dataset.hex}`); };
$("copy").onclick = () => copy($("css").textContent, "Copied the CSS");

const bytes = Uint8Array.from(atob(SAMPLE), (ch) => ch.charCodeAt(0));
load(new Blob([bytes], { type: "image/webp" }));
