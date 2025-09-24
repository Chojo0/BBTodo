import React, { useContext, useState } from 'react';
import { CartContext } from '../../context/CartContext';
import { Link } from 'react-router-dom';
import { IoIosCloseCircle } from "react-icons/io";
import Checkout from './CheckOut';

const Car = () => {
    const { car, precioTotal, vaciarCar, incrementarCantidad, decrementarCantidad } = useContext(CartContext);
    const [showCheckout, setShowCheckout] = useState(false);

    const handlerVaciar = () => {
        vaciarCar();
    };
 
    return (
        <div className='car container'>
            <h2 className="carTitle">Carrito</h2>

            <div className="carContain">
                {
                    car.map((prod) => (
                        <div key={prod.id} className='carDetails'>
                            <div className="imgCar">
                                <img src={prod.imagen} alt={prod.nombre} />
                            </div>

                            <div className="productInfo">
                                <h3>{prod.nombre}</h3>
                                <p>Precio unitario: ${prod.precio}</p>
                            </div>

                            <div className="productQuantity">
                                <button className='btn' onClick={() => decrementarCantidad(prod.id)} >-</button>
                                <p>Cantidad: {prod.cantidad}</p>
                                <button className='btn' onClick={() => incrementarCantidad(prod.id)} >+</button>
                            </div>

                            <div className="totalPrice">
                                <p>Precio total: ${prod.precio * prod.cantidad}</p>
                            </div>
                        </div>
                    ))
                }
            </div>

            <div className="cartSummary">
                {car.length > 0 ? (
                    <>
                        <h2 className='secondaryTitle'>Precio Total: ${precioTotal()}</h2>
                        <button className='btn' onClick={handlerVaciar}>Vaciar</button>
                        <button className='btn' onClick={() => setShowCheckout(true)}>
                            <Link>Pagar</Link>
                        </button>
                    </>
                ) : (
                    <h2 className='secondaryTitle'>El carrito está vacío</h2>
                )}
            </div>

            {/* Aquí usamos el Checkout */}
            {showCheckout && <Checkout onClose={() => setShowCheckout(false)} />}
        </div>
    );
};

export default Car;
