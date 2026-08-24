function TrainerCard({ name, specialization, available }) {
  const availabilityText = {
    true: "Available",
    false: "Fully Booked"
  };

  return (
    <div className="trainer-card">
      <h3>{name}</h3>
      <p>Specialization: {specialization}</p>

      <p className={available ? "available" : "booked"}>
        {availabilityText[available]}
      </p>
    </div>
  );
}

export default TrainerCard;