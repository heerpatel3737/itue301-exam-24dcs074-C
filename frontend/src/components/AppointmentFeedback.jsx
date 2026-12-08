import { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";

const FEEDBACK_STORAGE_KEY = "medislot_feedback";

function getStoredFeedback(appointmentNo) {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw);
    return all?.[appointmentNo] || null;
  } catch {
    return null;
  }
}

function saveStoredFeedback(appointmentNo, entry) {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[appointmentNo] = entry;
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}

export default function AppointmentFeedback({ appointmentNo, doctorName }) {
  const [savedFeedback, setSavedFeedback] = useState(() =>
    getStoredFeedback(appointmentNo)
  );
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError("Please select a star rating from 1 to 5.");
      return;
    }

    const entry = {
      rating,
      review: review.trim(),
      doctorName,
      submittedAt: new Date().toISOString(),
    };

    saveStoredFeedback(appointmentNo, entry);
    setSavedFeedback(entry);
    setError("");
  };

  if (savedFeedback) {
    return (
      <div className="feedback-box feedback-thankyou" role="status">
        <div className="feedback-thankyou-head">
          <CheckCircle2 size={17} color="#067647" />
          <strong>Thank you for sharing your feedback!</strong>
        </div>
        <div
          className="feedback-stars-display"
          aria-label={`Rated ${savedFeedback.rating} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={15}
              fill={star <= savedFeedback.rating ? "#d97706" : "none"}
              color={star <= savedFeedback.rating ? "#d97706" : "#9aa8a7"}
            />
          ))}
          <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            ({savedFeedback.rating}/5)
          </span>
        </div>
        {savedFeedback.review && (
          <p className="feedback-review-quote">&ldquo;{savedFeedback.review}&rdquo;</p>
        )}
      </div>
    );
  }

  return (
    <form className="feedback-box" onSubmit={handleSubmit}>
      <div className="feedback-title">Rate your consultation</div>

      <div
        className="feedback-stars"
        role="radiogroup"
        aria-label={`Star rating for ${appointmentNo}`}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= (hoverRating || rating);
          return (
            <button
              key={star}
              type="button"
              className="star-btn"
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
              aria-checked={rating === star}
              role="radio"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => {
                setRating(star);
                setError("");
              }}
            >
              <Star
                size={20}
                fill={active ? "#d97706" : "none"}
                color={active ? "#d97706" : "#8ca19f"}
              />
            </button>
          );
        })}
      </div>

      <label
        htmlFor={`review-${appointmentNo}`}
        className="form-label"
        style={{ fontSize: "0.82rem", marginTop: "0.5rem" }}
      >
        Your Review (optional)
      </label>
      <textarea
        id={`review-${appointmentNo}`}
        rows={2}
        className="form-control feedback-textarea"
        placeholder="Share how your consultation went..."
        value={review}
        onChange={(e) => setReview(e.target.value)}
      />

      {error && (
        <p className="feedback-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn btn-secondary btn-sm" style={{ marginTop: "0.65rem" }}>
        Submit Feedback
      </button>
    </form>
  );
}
