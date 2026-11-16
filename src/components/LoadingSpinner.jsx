import PropTypes from 'prop-types';
function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="loading" role="status">
      <div className="spinner" aria-hidden="true"></div>
      <p>{message}</p>
    </div>
  );
}

LoadingSpinner.propTypes = {
  message: PropTypes.string
};

export default LoadingSpinner;
