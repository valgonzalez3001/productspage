import React from "react";
import { useNavigate } from "react-router";

function NoMatch() {
  const navigate = useNavigate();

  return (
    <div>
      <div id="info">Ruta no encontrada</div>
      <button id="volver" onClick={() => navigate(-1)}>Volver</button>
    </div>
  );
}

export default NoMatch;
