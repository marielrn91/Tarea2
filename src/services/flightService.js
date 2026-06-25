import api from "../api/axios";

export const searchFlights = (params) => {
  return api.get("/flights/search", {
    params,
  });
};

export const bookFlight = (flightId, token) => {
  return api.post(
    "/flights/book",
    { flightId },

    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};

export const getBooking = (bookingId, token) => {
  return api.get(`/flights/book/${bookingId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
