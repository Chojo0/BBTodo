// src/components/Navbar/Navbar.jsx
import React, { useContext, useEffect, useState } from "react";
import "./navbar.css";
import { GiMeltingIceCube } from "react-icons/gi";
import { IoIosCloseCircle } from "react-icons/io";
import { RxDotsVertical } from "react-icons/rx";
import { HiShoppingCart } from "react-icons/hi";
import { Link } from "react-router-dom";
import { CartContext } from "../../context/CartContext";
import { auth } from "../../firebase/config.js";
import { signOut, onAuthStateChanged } from "firebase/auth";
import Login from "../auth/Login";
import { ADMIN_EMAILS } from "../../config/admins"; // <- el archivo con la lista de admins

const Navbar = () => {
  const [active, setActive] = useState("navBar");
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);
  const [showUserOptions, setShowUserOptions] = useState(false);
  const { quantityInCar } = useContext(CartContext);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (userFirebase) => {
      setUser(userFirebase);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = !!(user && user.email && ADMIN_EMAILS.includes(user.email));

  const showNav = () => setActive("navBar activeNavbar");
  const removeNavbar = () => setActive("navBar");
  const openLogin = () => {
    setShowLogin(true);
    setActive("navBar");
  };
  const closeLogin = () => setShowLogin(false);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setShowUserOptions(false);
  };

  return (
    <section className="navBarSection">
      <header className="header flex">
        <div className="logDiv">
          <Link to="/" className="logo flex">
            <h1>
              <GiMeltingIceCube className="icon" /> BBT Todo
            </h1>
          </Link>
        </div>

        <div className={active}>
          <ul className="navLists flex">
            <li className="navItem">
              <Link to="/" className="navLink">Inicio</Link>
            </li>
            <li className="navItem">
              <Link to="/productos" className="navLink">Productos</Link>
            </li>
            <li className="navItem">
              <Link to="#" className="navLink">Contacto</Link>
            </li>

            {/* BOTÓN INVENTARIO solo para admins */}
            {isAdmin && (
              <li className="navItem">
                <Link to="/inventario" className="navLink btn">
                  Inventario
                </Link>
              </li>
            )}

            {/* Usuario logueado o botón Login */}
            {user ? (
              <div className="userMenu">
                <button
                  className="btn"
                  onClick={() => setShowUserOptions((s) => !s)}
                  style={{ color: "white" }} // si quieres que el nombre sea blanco
                >
                  {user.displayName || user.email}
                </button>

                {showUserOptions && (
                  <div className="userOptions">
                    <Link to="/perfil">
                      <button className="btn small" style={{ color: "white" }}>Mis datos</button>
                    </Link>

                    {isAdmin && (
                      <Link to="/inventario">
                        <button className="btn small" style={{ color: "white" }}>Inventario</button>
                      </Link>
                    )}

                    <button className="btn small" onClick={handleLogout} style={{ color: "white" }}>
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button className="btn" onClick={openLogin}>
                <span>Login</span>
              </button>
            )}

            <button className="btn flex">
              <Link to="/car">
                <HiShoppingCart className="car" />
                <span className="carQuantity">{quantityInCar()}</span>
              </Link>
            </button>
          </ul>

          <div onClick={removeNavbar} className="closeNavbar">
            <IoIosCloseCircle className="icon" />
          </div>
        </div>

        {/* Modal Login */}
        {showLogin && <Login closeLogin={closeLogin} />}

        <div onClick={showNav} className="toggleNavbar">
          <RxDotsVertical className="icon" />
        </div>
      </header>
    </section>
  );
};

export default Navbar;
