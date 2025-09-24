import React, { useContext, useEffect, useState, useCallback } from 'react';
import Slider from 'react-slick';
import { CartContext } from '../../context/CartContext';
import { FaShoppingCart } from 'react-icons/fa';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import './BestSellersSlider.css';

const BestSellersSlider = () => {
  const { addedToCar } = useContext(CartContext);
  const [products, setProducts] = useState([]);

  /** 📌 Obtener los productos más caros */
  const fetchMostExpensiveProducts = useCallback(async () => {
    try {
      const productsRef = collection(db, 'productos');
      const querySnapshot = await getDocs(productsRef);

      const fetchedProducts = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        cantidad: 1
      }));

      const mostExpensiveProducts = fetchedProducts
        .sort((a, b) => b.precio - a.precio)
        .slice(0, 6);

      setProducts(mostExpensiveProducts);
    } catch (error) {
      console.error('❌ Error obteniendo productos:', error);
    }
  }, []);

  useEffect(() => {
    fetchMostExpensiveProducts();
  }, [fetchMostExpensiveProducts]);

  /** 📌 Controlar cantidad */
  const updateQuantity = (id, delta, stock) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, cantidad: Math.max(1, Math.min(p.cantidad + delta, stock)) }
          : p
      )
    );
  };

  /** 📌 Configuración del slider */
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3500,
    centerMode: true,
    centerPadding: '0',
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 600, settings: { slidesToShow: 1, initialSlide: 1 } }
    ]
  };

  return (
    <div className="best-sellers-slider section container">
      <h1 data-aos="fade-right" className="home-title">Productos más vendidos</h1>
      <p data-aos="fade-right" className="home-description">
        Explora nuestros productos más populares
      </p>

      <Slider {...settings}>
        {products.map(({ id, imagen, nombre, descripcion, precio, cantidad, stock }) => (
          <div key={id} className="slide-container">
            <div
              className="slide-image"
              style={{ backgroundImage: `url(${imagen})` }}
            />
            <div className="slide-content">
              <h1 className="title">{nombre}</h1>
              <p className="content">{descripcion?.length > 90 ? descripcion.slice(0, 87) + '...' : descripcion}</p>

              <div className="price-qty">
                <p className="price">${precio.toFixed(2)}</p>
                <div className="quantity-control">
                  <button aria-label="Disminuir cantidad" onClick={() => updateQuantity(id, -1, stock)}>-</button>
                  <span>{cantidad}</span>
                  <button aria-label="Aumentar cantidad" onClick={() => updateQuantity(id, 1, stock)}>+</button>
                </div>
              </div>

              <button
                onClick={() => addedToCar({ id, imagen, nombre, precio, cantidad, stock }, cantidad)}
                className="add-to-cart"
              >
                <FaShoppingCart className="cart-icon" /> Agregar
              </button>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default BestSellersSlider;
