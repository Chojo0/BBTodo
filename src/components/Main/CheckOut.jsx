import React, { useContext, useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { addDoc, collection, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config.js';
import { IoIosCloseCircle } from "react-icons/io";
import { CartContext } from '../../context/CartContext';
import { getAuth, onAuthStateChanged } from "firebase/auth";

const Checkout = ({ onClose }) => {
  const { car, precioTotal, vaciarCar } = useContext(CartContext);
  const [pedidoId, setPedidoId] = useState('');
  const { register, handleSubmit, setValue } = useForm();
  const [userData, setUserData] = useState({ nombre: "", direccion: "", email: "" });

  // 🔽 Detectar usuario logueado y autocompletar
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserData({
          nombre: user.displayName || "",
          direccion: user.photoURL || "", // si usas dirección en Firestore, deberías traerla desde ahí
          email: user.email || ""
        });

        // Autocompletar valores en el formulario
        setValue("name", user.displayName || "");
        setValue("direcc", user.photoURL || ""); 
        setValue("email", user.email || "");
      }
    });

    return () => unsubscribe();
  }, [setValue]);

  // 🔽 Restar stock en Firestore
  const restarInventario = async () => {
    for (const producto of car) {
      const productoRef = doc(db, 'productos', producto.id);
      const productoSnap = await getDoc(productoRef);

      if (productoSnap.exists()) {
        const productoData = productoSnap.data();
        const nuevoStock = (productoData.stock || 0) - producto.cantidad;

        if (nuevoStock < 0) {
          console.warn(`No hay suficiente stock para ${productoData.nombre}`);
          continue;
        }

        await updateDoc(productoRef, { stock: nuevoStock });
      }
    }
  };

  const purchase = async (data) => {
    const pedido = {
      cliente: data,
      productos: car,
      total: precioTotal(),
      fecha: new Date().toISOString()
    };

    try {
      const pedidoRef = collection(db, 'pedidos');
      const docPedido = await addDoc(pedidoRef, pedido);

      // 🔽 Restamos el stock después de crear el pedido
      await restarInventario();

      setPedidoId(docPedido.id);
      vaciarCar();
    } catch (error) {
      console.error("Error al realizar el pedido:", error);
    }
  };

  return (
    <div className="checkOut activeCheckOut">
      <h2 className='checkOutTitle'>Finalizar compra</h2>

      {!pedidoId ? (
        <form className='formulary' onSubmit={handleSubmit(purchase)}>
          <input 
            type="text" 
            placeholder='Ingresa tu nombre' 
            defaultValue={userData.nombre}
            {...register("name", { required: true })} 
          />
          <input 
            type="text" 
            placeholder='Ingresa tu dirección' 
            defaultValue={userData.direccion}
            {...register("direcc", { required: true })} 
          />
          <input 
            type="email" 
            placeholder='Ingresa tu correo' 
            defaultValue={userData.email}
            {...register("email", { required: true })} 
          />
          <button className='btn' type="submit">Enviar</button>
        </form>
      ) : (
        <div className="purchaseComfirm activePurchaseComfirm">
          <h2 className="purchaseTitle">¡Compra realizada!</h2>
          <p className="idPedido">ID del pedido: {pedidoId}</p>
        </div>
      )}

      <div onClick={onClose} className="closeCheckOut">
        <IoIosCloseCircle className='icon' />
      </div>
    </div>
  );
};

export default Checkout;
