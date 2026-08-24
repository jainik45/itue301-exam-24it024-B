import { Link } from "react-router-dom";

function MyBookingsPage() {
  return (
    <div>
      <h1>My Bookings</h1>

      <p>No bookings available.</p>

      <Link to="/classes">View Classes</Link>
    </div>
  );
}

export default MyBookingsPage;