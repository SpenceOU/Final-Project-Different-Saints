import PropTypes from 'prop-types';

// Hidden CSRF token sent with every form (see utils/csrf.js)
function CsrfField({ token }) {
  return <input type="hidden" name="csrfToken" value={token} data-testid="csrf-token" readOnly />;
}

CsrfField.propTypes = {
  token: PropTypes.string.isRequired
};

export default CsrfField;
