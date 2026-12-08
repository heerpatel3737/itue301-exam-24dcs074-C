export default function Loading({ message = "Loading..." }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p style={{ margin: 0, fontWeight: 500 }}>{message}</p>
    </div>
  );
}
