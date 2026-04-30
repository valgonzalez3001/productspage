import React from "react";
import logo from "./logo.png";
import './Header.css';

function Header() {
    return (
        <div id="cabecera"> 
            <img src={logo} alt="Logo" className="logo" />
            <h3 className="mensaje">Bienvenido a la página de Valeria Carolina González Alonso</h3>
        </div>
    );
}

export default Header;