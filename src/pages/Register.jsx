import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getBackendMessage } from "../api/errors";
import { register } from "../services/authService";

export function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    password: "",
  });
  const [message, setMessage] = useState("");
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

    if (!form.email || !form.firstName || !form.lastName || !form.password) {
      setMessage("Todos los campos son obligatorios.");
      return;
    }

    try {
      setLoading(true);
      await register(form);
      navigate("/login", {
        state: {
          message: "Usuario creado correctamente. Ahora puedes iniciar sesion.",
        },
      });
    } catch (error) {
      setMessage(getBackendMessage(error, "No se pudo crear el usuario."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="panel">
        <h1>Registro</h1>

        <form className="form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              placeholder="alice@example.com"
              onChange={handleChange}
            />
          </label>

          <label>
            Nombre
            <input
              type="text"
              name="firstName"
              value={form.firstName}
              placeholder="Alice"
              onChange={handleChange}
            />
          </label>

          <label>
            Apellido
            <input
              type="text"
              name="lastName"
              value={form.lastName}
              placeholder="Smith"
              onChange={handleChange}
            />
          </label>

          <label>
            Contrasena
            <input
              type="password"
              name="password"
              value={form.password}
              placeholder="Password1"
              onChange={handleChange}
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Creando..." : "Registrarse"}
          </button>
        </form>

        {message && <p className="message error">{message}</p>}

        <p className="muted">
          Ya tienes cuenta? <Link to="/">Ir al login</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
