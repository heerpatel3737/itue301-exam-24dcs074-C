function getDoctorAvatarUrl(name = "", specialization = "") {
  const palettes = [
    { bg: "#DCEFEB", coat: "#FFFFFF", accent: "#176B68", skin: "#F2C9AC", hair: "#2B3A3B" },
    { bg: "#F3E6D8", coat: "#FFFFFF", accent: "#125451", skin: "#E5B493", hair: "#1F2937" },
    { bg: "#E0F2F1", coat: "#FFFFFF", accent: "#0F766E", skin: "#D9A482", hair: "#3B2F2F" },
    { bg: "#E6F4F1", coat: "#FFFFFF", accent: "#176B68", skin: "#F0C3A4", hair: "#243032" },
  ];
  const hash = (name + specialization)
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const p = palettes[hash % palettes.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
    <rect width="96" height="96" rx="22" fill="${p.bg}"/>
    <circle cx="48" cy="36" r="16" fill="${p.skin}"/>
    <path d="M32 34c0-10 7-17 16-17s16 7 16 17c-3-4-8-6-16-6s-13 2-16 6z" fill="${p.hair}"/>
    <path d="M22 90c0-15 11-26 26-26s26 11 26 26H22z" fill="${p.coat}"/>
    <path d="M38 64l10 14 10-14" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M35 66v9a5 5 0 0 0 10 0v-9" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="59" cy="75" r="3" fill="${p.accent}"/>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function DoctorProfileCard({
  doctor,
  selected = false,
  interactive = false,
  onSelect,
}) {
  const avatarSrc = getDoctorAvatarUrl(doctor.name, doctor.specialization);

  const cardBody = (
    <>
      <div className="doctor-card-top">
        <img
          src={avatarSrc}
          alt={doctor.name}
          className="doctor-profile-img"
          width={64}
          height={64}
        />
        <span
          className="status-badge"
          style={
            doctor.isAvailable
              ? { backgroundColor: "#dcefeb", color: "#176b68" }
              : { backgroundColor: "#eef1f2", color: "#5b676d" }
          }
        >
          {doctor.isAvailable ? "Available" : "Unavailable"}
        </span>
      </div>

      <h3 className="doctor-card-name">{doctor.name}</h3>
      <p className="doctor-card-spec">{doctor.specialization}</p>

      <div className="doctor-card-bottom">
        <span className="doctor-fee-label">Consultation Fee</span>
        <strong className="doctor-fee-value">₹{doctor.consultationFee}</strong>
      </div>
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        disabled={!doctor.isAvailable}
        className={`doctor-card ${selected ? "selected" : ""}`}
        onClick={() => onSelect?.(doctor._id)}
      >
        {cardBody}
      </button>
    );
  }

  return <article className="doctor-card doctor-card-static">{cardBody}</article>;
}
