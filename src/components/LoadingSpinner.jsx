function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="loading" role="status">
      <div className="spinner" aria-hidden="true"></div>
      <p>{message}</p>
    </div>
  );
}

export default LoadingSpinner;
