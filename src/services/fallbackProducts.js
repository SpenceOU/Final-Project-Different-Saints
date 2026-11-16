// Sample data in Shopify's format. Used only if the live store can't be reached,
// so the site still works during development or if the store blocks the request.
const sizes = ['S', 'M', 'L', 'XL'];
const colors = [
  { name: 'Black' },
  { name: 'Brown' },
  { name: 'Magenta' },
  { name: 'Blue' },
  { name: 'Green' }
];

let variantId = 1000;
const haloVariants = colors.flatMap((color) =>
  sizes.map((size) => ({
    id: variantId++,
    title: `${color.name} / ${size}`,
    price: '135.00',
    available: true,
    option1: color.name,
    option2: size,
    option3: null
  }))
);

export const fallbackProducts = [
  {
    id: 1,
    title: 'Halo Zip Up',
    handle: 'halo-zip-up',
    body_html:
      '<p>This oversized piece blends structure, distress, and intention. A boxy silhouette and heavyweight French terry give it weight and presence, while a YKK brass zipper and ring hardware detail set it apart from anything ordinary. Vintage acid wash and reverse stitching bring contrast to the design, creating a balance between raw and refined.</p><p>Torn by grace.</p>',
    product_type: 'Hoodies',
    images: colors.map((color) => ({
      src: `/samples/halo-${color.name.toLowerCase()}.svg`
    })),
    options: [
      { name: 'Color', values: colors.map((c) => c.name) },
      { name: 'Size', values: sizes }
    ],
    variants: haloVariants
  },
  simpleProduct(2, 'Saints Heavyweight Tee', 'saints-heavyweight-tee', 'Tees', '55.00', 'tee'),
  simpleProduct(3, 'Grace Sweatpants', 'grace-sweatpants', 'Bottoms', '95.00', 'sweatpants'),
  simpleProduct(4, 'Proof Trucker Hat', 'proof-trucker-hat', 'Accessories', '40.00', 'hat', false)
];

// Builds a simple sample product with sizes only
function simpleProduct(id, title, handle, type, price, image, available = true) {
  return {
    id,
    title,
    handle,
    body_html: `<p>Sample ${type.toLowerCase()} from Different Saints. Shown when the live store can't be reached.</p>`,
    product_type: type,
    images: [{ src: `/samples/${image}.svg` }],
    options: [{ name: 'Size', values: sizes }],
    variants: sizes.map((size, index) => ({
      id: id * 100 + index,
      title: size,
      price,
      available,
      option1: size,
      option2: null,
      option3: null
    }))
  };
}
