import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TrainerCard from "../components/TrainerCard";
import { useAuth } from "../context/AuthContext";

function ClassesPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/v1/trainers", {
      headers: {
        Authorization: "Bearer test"
      }
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch trainers");
        }

        return response.json();
      })
      .then((data) => {
        setTrainers(data);
        setLoading(false);
      })
      .catch((error) => {
        setError(error.message);
        setLoading(false);
      });
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const filteredTrainers = trainers.filter((trainer) =>
    trainer.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <h2>Loading trainers...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <div>
      <h1>FitZone Classes</h1>

      <button onClick={handleLogout}>Logout</button>

      <br />
      <br />

      <input
        type="text"
        placeholder="Search trainer"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {filteredTrainers.map((trainer) => (
        <TrainerCard
          key={trainer.id}
          name={trainer.name}
          specialization={trainer.specialization}
          available={trainer.available}
        />
      ))}
    </div>
  );
}

export default ClassesPage;