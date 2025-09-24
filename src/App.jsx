import React, { useState } from 'react';
import './app.css';
import Navbar from './components/Navbar/Navbar';
import Home from './components/Home/Home';
import Footer from './components/Footer/Footer';
import ChatBot from './components/chat/ChatBot';
import Main from './components/Main/Main';
import AgeConfirmation from './AgeConfirmation';
import Perfil from './components/auth/Perfil.jsx';
import Register from './components/auth/Register.jsx';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import 'swiper/swiper-bundle.css';
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import { AuthProvider } from './context/AuthContext';
import Inventario from "./components/inventory/Inventario";

const App = () => {
    const [showAgeConfirmation, setShowAgeConfirmation] = useState(true); // Estado para mostrar el mensaje de confirmación de edad
    const [isAdult, setIsAdult] = useState(false); // Estado para controlar si el usuario es adulto

    const handleAgeConfirmation = (isAdult) => {
        setIsAdult(isAdult);
        setShowAgeConfirmation(false); // Oculta el mensaje de confirmación de edad cuando el usuario confirma su edad
    };

    return (
        <AuthProvider>
            <CartProvider>
                <Router>
                    <Navbar />
                    <Routes>
                        <Route path="/inventario" element={<Inventario />} />
                        <Route path="/" element={isAdult ? <Home /> : <AgeConfirmation onConfirm={handleAgeConfirmation} />} />
                        <Route path="/perfil" element={<Perfil />} />
                        <Route path="/registro" element={<Register />} />
                    </Routes>
                    <Main />
                    <Footer />
                    <ChatBot />
                </Router>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
