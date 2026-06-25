import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getBackendMessage } from "../api/errors";
import { getCurrentUser } from "../services/authService";
import { saveBooking } from "../services/bookingStorage";
import { bookFlight, getBooking, searchFlights } from "../services/flightService";

const buildSearchParams = (filters) => {
  return Object.fromEntries(
    Object.entries(filters)
      .filter(([, value]) => value.trim() !== "")
      .map(([key, value]) => {
        if (key.startsWith("estDepartureTime")) {
          return [key, new Date(value).toISOString()];
        }

        return [key, value];
      })
  );
};

function Flights() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    airlineName: "",
    flightNumber: "",
    estDepartureTimeFrom: "",
    estDepartureTimeTo: "",
  });
  const [user, setUser] = useState(null);
  const [flights, setFlights] = useState([]);
  const [lastBooking, setLastBooking] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const loadFlights = async (params = {}, options = {}) => {
    try {
      setLoading(true);
      if (!options.keepMessage) {
        setMessage("");
      }
      const response = await searchFlights(params);
      setFlights(response.data.items || []);
    } catch (error) {
      setMessageType("error");
      setMessage(getBackendMessage(error, "No se pudieron cargar los vuelos."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await getCurrentUser(token);
        setUser(response.data);
      } catch (error) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    };

    loadUser();
    loadFlights();
  }, [navigate, token]);

  const handleChange = (event) => {
    setFilters({
      ...filters,
      [event.target.name]: event.target.value,
    });
  };

  const handleSearch = (event) => {
    event.preventDefault();

    loadFlights(buildSearchParams(filters));
  };

  const handleBook = async (flight) => {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await bookFlight(flight.id, token);
      const bookingId = response.data.id;
      const bookingResponse = await getBooking(bookingId, token);
      const bookingDetail = {
        ...bookingResponse.data,
        airlineName: flight.airlineName,
      };

      saveBooking(user, {
        id: bookingId,
        airlineName: flight.airlineName,
      });
      setLastBooking(bookingDetail);
      setMessageType("success");
      setMessage(`Reserva creada correctamente. ID de reserva: ${bookingId}`);
      loadFlights(buildSearchParams(filters), { keepMessage: true });
    } catch (error) {
      setMessageType("error");
      setMessage(getBackendMessage(error, "No se pudo reservar este vuelo."));
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <main className="flights-page">
      <header className="topbar">
        <div>
          <h1>Vuelos</h1>
        </div>
        <nav className="nav-actions">
          <Link to="/my-bookings">Mis reservas</Link>
          <button className="secondary" type="button" onClick={logout}>
            Cerrar sesion
          </button>
        </nav>
      </header>

      <form className="search-bar" onSubmit={handleSearch}>
        <label>
          Aerolinea
          <input
            type="text"
            name="airlineName"
            value={filters.airlineName}
            onChange={handleChange}
            placeholder="LATAM"
          />
        </label>

        <label>
          Vuelo
          <input
            type="text"
            name="flightNumber"
            value={filters.flightNumber}
            onChange={handleChange}
            placeholder="LA123"
          />
        </label>

        <label>
          Salida desde
          <input
            type="datetime-local"
            name="estDepartureTimeFrom"
            value={filters.estDepartureTimeFrom}
            onChange={handleChange}
          />
        </label>

        <label>
          Salida hasta
          <input
            type="datetime-local"
            name="estDepartureTimeTo"
            value={filters.estDepartureTimeTo}
            onChange={handleChange}
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </form>

      {message && <p className={`message ${messageType}`}>{message}</p>}

      {lastBooking && (
        <section className="booking-detail">
          <h2>Detalle de la ultima reserva</h2>
          <dl>
            <div>
              <dt>ID</dt>
              <dd>{lastBooking.id}</dd>
            </div>
            <div>
              <dt>Vuelo</dt>
              <dd>{lastBooking.flightNumber}</dd>
            </div>
            <div>
              <dt>Aerolinea</dt>
              <dd>{lastBooking.airlineName}</dd>
            </div>
            <div>
              <dt>Salida</dt>
              <dd>{new Date(lastBooking.estDepartureTime).toLocaleString()}</dd>
            </div>
            <div>
              <dt>Llegada</dt>
              <dd>{new Date(lastBooking.estArrivalTime).toLocaleString()}</dd>
            </div>
          </dl>
        </section>
      )}

      <section className="flight-list">
        {flights.length === 0 && !loading ? (
          <p className="muted">No hay vuelos para mostrar.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Numero</th>
                  <th>Aerolinea</th>
                  <th>Salida</th>
                  <th>Llegada</th>
                  <th>Asientos</th>
                  <th>Accion</th>
                </tr>
              </thead>
              <tbody>
                {flights.map((flight) => (
                  <tr key={flight.id}>
                    <td>{flight.flightNumber}</td>
                    <td>{flight.airlineName}</td>
                    <td>{new Date(flight.estDepartureTime).toLocaleString()}</td>
                    <td>{new Date(flight.estArrivalTime).toLocaleString()}</td>
                    <td>{flight.availableSeats}</td>
                    <td>
                      <button type="button" onClick={() => handleBook(flight)}>
                        Reservar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Flights;
