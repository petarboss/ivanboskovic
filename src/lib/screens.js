// How wide a photo is drawn, for the browser to choose its file by (the sizes attribute): `narrow` in the layout of
// phones, which tablets held upright share (a narrow screen, or a tall one up to 1100px wide), `wide` elsewhere. The
// boundary is the one of the styles (src/styles/site.css) and of the script (src/scripts/site.js).
export const sizes = (narrow, wide) => `(max-width: 860px) ${narrow}, (max-width: 1100px) and (orientation: portrait) ${narrow}, ${wide}`;
