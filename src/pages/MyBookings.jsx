import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getBackendMessage } from "../api/errors";
import { getCurrentUser } from "../services/authService";
import { getBooking } from "../services/flightService";
import { getSavedBookings } from "../services/bookingStorage";

function MyBookings() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const userResponse = await getCurrentUser(token);
        const currentUser = userResponse.data;
        const savedBookings = getSavedBookings(currentUser);

        setUser(currentUser);

        const bookingDetails = await Promise.all(
          savedBookings.map(async (savedBooking) => {
            const response = await getBooking(savedBooking.id, token);
            return {
              ...savedBooking,
              ...response.data,
            };
          })
        );

        setBookings(bookingDetails);
      } catch (error) {
        setMessage(getBackendMessage(error, "No se pudieron cargar tus reservas."));
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [token]);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <main className="flights-page">
      <header className="topbar">
        <div>
          <h1>Mis reservas</h1>
        </div>

        <nav className="nav-actions">
          <Link to="/flights">Buscar vuelos</Link>
          <button className="secondary" type="button" onClick={logout}>
            Cerrar sesion
          </button>
        </nav>
      </header>

      {message && <p className="message error">{message}</p>}

      {loading ? (
        <p className="muted">Cargando reservas...</p>
      ) : bookings.length === 0 ? (
        <p className="muted">Todavia no tienes reservas guardadas.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Vuelo</th>
                <th>Aerolinea</th>
                <th>Salida</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.id}</td>
                  <td>{booking.flightNumber}</td>
                  <td>{booking.airlineName || "No disponible"}</td>
                  <td>{new Date(booking.estDepartureTime).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default MyBookings;
