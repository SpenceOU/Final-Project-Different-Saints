import PropTypes from 'prop-types';
function QuantitySelector({ quantity, onChange, label = 'Quantity' }) {
  return (
    <div className="quantity" role="group" aria-label={label}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(quantity - 1)}>−</button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(quantity + 1)}>+</button>
    </div>
  );
}

QuantitySelector.propTypes = {
  quantity: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  label: PropTypes.string
};

export default QuantitySelector;
