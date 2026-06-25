const getStorageKey = (user) => {
  return `bookingIds:${user?.email || user?.username || "current"}`;
};

export const getSavedBookings = (user) => {
  const rawBookings = localStorage.getItem(getStorageKey(user));

  if (!rawBookings) {
    return [];
  }

  try {
    return JSON.parse(rawBookings);
  } catch (error) {
    return [];
  }
};

export const saveBooking = (user, booking) => {
  const storageKey = getStorageKey(user);
  const currentBookings = getSavedBookings(user);
  const bookingExists = currentBookings.some((item) => item.id === booking.id);
  const nextBookings = bookingExists
    ? currentBookings
    : [...currentBookings, booking];

  localStorage.setItem(storageKey, JSON.stringify(nextBookings));
  return nextBookings;
};
