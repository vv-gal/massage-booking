import { useState, useEffect } from "react";

const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (err) => {
          setError("Не удалось получить местоположение");
          console.error(err);
        }
      );
    } else {
      setError("Геолокация не поддерживается вашим браузером");
    }
  }, []);

  return { location, error };
};

export default useGeolocation;
