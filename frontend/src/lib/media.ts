/**
 * Editorial photography for the storefront chrome (hero, category tiles, story band). Product
 * photography comes from the catalogue itself, so these are the only images the UI hard-codes.
 */
const pexels = (id: number, width = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`

export const editorial = {
  hero: pexels(32922275, 2000),
  heroPortrait: pexels(41741387, 1200),
  story: pexels(35373118, 1400),
  ceramics: pexels(35082703, 1000),
  textiles: pexels(6123227, 1000),
  lighting: pexels(38132516, 1000),
  leather: pexels(36364964, 1000),
}
