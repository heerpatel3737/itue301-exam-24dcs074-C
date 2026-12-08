import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQ_ITEMS = [
  {
    id: "booking",
    category: "Booking",
    question: "How do I book an appointment on MediSlot?",
    answer:
      "Sign in or register as a patient, open Book Appointment, select an available specialist, pick a future date and one of the morning clinic slots (09:00 to 12:30), choose In-person or Video, and confirm your booking to receive an appointment number starting with MS.",
  },
  {
    id: "cancellation",
    category: "Cancellation",
    question: "When and how can I cancel an appointment?",
    answer:
      "You can cancel any of your own appointments that currently have the 'booked' status directly from My Appointments using the Cancel button. Once cancelled, the slot opens up again for other patients.",
  },
  {
    id: "video",
    category: "Video Consultations",
    question: "How do video consultations differ from in-person visits?",
    answer:
      "Video consultations let you consult with your specialist remotely instead of visiting the clinic in person. Video appointments appear with a VIDEO badge in My Appointments and automatically qualify for a reduced consultation fee.",
  },
  {
    id: "fees",
    category: "Fees",
    question: "How is my consultation fee calculated?",
    answer:
      "In-person appointments are charged at 100% of the specialist's listed consultation fee. Video appointments are charged at 80% of the listed fee, rounded to the nearest rupee, and verified on the server when your booking is confirmed.",
  },
  {
    id: "appointments",
    category: "Appointments",
    question: "How can I track and filter my appointments?",
    answer:
      "Open My Appointments to view all of your past and upcoming visits. You can filter the list simultaneously by status (booked, checked-in, in-consultation, completed, cancelled) and visit type (in-person or video), and rate completed consultations.",
  },
];

export default function FaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="faq-section" aria-labelledby="faq-heading">
      <div className="faq-header">
        <span className="page-eyebrow">
          <HelpCircle
            size={13}
            style={{ verticalAlign: "-2px", marginRight: 5 }}
          />
          Frequently Asked Questions
        </span>
        <h2 id="faq-heading" style={{ marginBottom: "0.4rem" }}>
          Answers for a smooth clinic visit
        </h2>
        <p style={{ color: "var(--text-secondary)", margin: 0 }}>
          Everything you need to know about booking, cancellations, video
          consultations, fees, and tracking your appointments.
        </p>
      </div>

      <div className="faq-list">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className={`faq-item ${isOpen ? "open" : ""}`}
            >
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => toggleItem(item.id)}
              >
                <span className="faq-trigger-left">
                  <span className="faq-category-chip">{item.category}</span>
                  <span className="faq-question-text">{item.question}</span>
                </span>
                <ChevronDown
                  size={18}
                  className={`faq-chevron ${isOpen ? "rotated" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div
                  id={`faq-panel-${item.id}`}
                  className="faq-answer"
                  role="region"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
