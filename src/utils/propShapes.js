import PropTypes from 'prop-types';

// Shared prop shapes so every component describes data the same way
export const productShape = PropTypes.shape({
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  handle: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  price: PropTypes.number.isRequired,
  images: PropTypes.arrayOf(PropTypes.string).isRequired,
  available: PropTypes.bool
});

export const cartItemShape = PropTypes.shape({
  variantId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  handle: PropTypes.string,
  title: PropTypes.string.isRequired,
  variantTitle: PropTypes.string,
  price: PropTypes.number.isRequired,
  image: PropTypes.string,
  quantity: PropTypes.number.isRequired
});
