// The page: a vellum background, and a way to place finished sheets on it.
// L is the page: { X0, Y0, FW, FH, seed }, its corner, its width and height, and a seed for the mottling.

const BG = { page: '#efe3c6', edge: '#d9c59b', tone: .55 };
// vellum: flat tone, slow mottle, edge darkening, a fine tooth
export function paper(L, id = 'v' + L.seed, colours = {}) {
  const { X0, Y0, FW, FH } = L, B = { ...BG, ...colours };
  return `<defs>
<radialGradient id="${id}g" cx=".5" cy=".47" r=".74"><stop offset=".55" stop-color="${B.edge}" stop-opacity="0"/><stop offset="1" stop-color="${B.edge}" stop-opacity=".95"/></radialGradient>
<filter id="${id}t" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(.9 * 640 / FW).toFixed(3)}" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .16  0 0 0 ${(-.9 * B.tone).toFixed(2)} ${(.55 * B.tone).toFixed(2)}"/></filter>
<filter id="${id}m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(6 / FW).toFixed(5)}" numOctaves="3" seed="${L.seed % 89}"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .43  0 0 0 0 .25  0 0 0 ${(.8 * B.tone).toFixed(2)} ${(-.34 * B.tone).toFixed(2)}"/></filter>
</defs>
<rect x="${X0}" y="${Y0}" width="${FW}" height="${FH}" fill="${B.page}"/>
<rect x="${X0}" y="${Y0}" width="${FW}" height="${FH}" filter="url(#${id}m)"/>
<rect x="${X0}" y="${Y0}" width="${FW}" height="${FH}" fill="url(#${id}g)"/>
<rect x="${X0}" y="${Y0}" width="${FW}" height="${FH}" filter="url(#${id}t)"/>`;
}
// a sheet's own <svg> made into a nested one placed on the page
export const nest = (S, L) => S.svg({ viewBox: `${L.X0} ${L.Y0} ${L.FW} ${L.FH}` }).replace(/^<svg[^>]*>/, `<svg x="${L.X0}" y="${L.Y0}" width="${L.FW}" height="${L.FH}" viewBox="${L.X0} ${L.Y0} ${L.FW} ${L.FH}">`);
