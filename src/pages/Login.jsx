import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getBackendMessage } from "../api/errors";
import { login } from "../services/authService";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState(location.state?.message || "");
  const [messageType, setMessageType] = useState(
    location.state?.message ? "success" : "error"
  );
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!form.email || !form.password) {
      setMessageType("error");
      setMessage("Ingresa tu email y contrasena.");
      return;
    }

    try {
      setLoading(true);
      const response = await login(form);
      localStorage.setItem("token", response.data.token);
      navigate("/flights");
    } catch (error) {
      setMessageType("error");
      setMessage(
        getBackendMessage(error, "No se pudo iniciar sesion. Revisa tus credenciales.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="panel">
        <h1>Fly Away</h1>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="alice@example.com"
            />
          </label>

          <label>
            Contrasena
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password1"
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        {message && <p className={`message ${messageType}`}>{message}</p>}

        <p className="muted">
          No tienes cuenta? <Link to="/register">Registrate</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
