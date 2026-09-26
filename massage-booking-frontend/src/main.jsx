import React from "react";
import ReactDOM from "react-dom/client";
import AppRouter from "./App"; // Импортируем ваш роутер
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppRouter />
    <ToastContainer />
  </React.StrictMode>
);
