// Helpers that turn Shopify's product format into what our components need

// Remove HTML tags from Shopify descriptions
export function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

// Find the values for an option like "Color" or "Size"
export function getOptionValues(product, name) {
  const option = (product.options || []).find(
    (opt) => opt.name.toLowerCase() === name.toLowerCase()
  );
  return option ? option.values : [];
}

// Convert a raw Shopify product into a simpler object
export function normalizeProduct(product) {
  const variants = product.variants || [];
  const prices = variants.map((v) => parseFloat(v.price)).filter((p) => !Number.isNaN(p));

  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    description: stripHtml(product.body_html),
    category: product.product_type || 'Apparel',
    price: prices.length ? Math.min(...prices) : 0,
    images: (product.images || []).map((img) => img.src),
    options: (product.options || []).map((opt) => ({ name: opt.name, values: opt.values })),
    variants: variants.map((v) => ({
      id: v.id,
      title: v.title,
      price: parseFloat(v.price),
      available: v.available !== false,
      option1: v.option1,
      option2: v.option2,
      option3: v.option3
    })),
    available: variants.some((v) => v.available !== false)
  };
}

// Find the variant that matches the selected options, e.g. { Color: 'Black', Size: 'M' }
export function findVariant(product, selected) {
  return product.variants.find((variant) =>
    product.options.every((opt, index) => variant[`option${index + 1}`] === selected[opt.name])
  );
}
