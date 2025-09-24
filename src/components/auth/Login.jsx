import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { auth, db } from '../../firebase/config';
import { setDoc, doc, getDoc } from 'firebase/firestore';
import { IoIosCloseCircle } from 'react-icons/io';
import './Login.css';

const Login = ({ closeLogin, setLoginError, loginError }) => {
  const { register, handleSubmit, reset, watch } = useForm();
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (data) => {
    const {
      email,
      password,
      nombre,
      apellido,
      tipoDocumento,
      cedula,
      telefono,
      fechaNacimiento,
      genero,
    } = data;

    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Guardar datos del usuario en Firestore
        await setDoc(doc(db, "usuarios", user.uid), {
          email,
          uid: user.uid,
          nombre,
          apellido,
          tipoDocumento,
          cedula,
          telefono,
          fechaNacimiento,
          genero,
          registradoCon: "formulario",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }

      setError('');
      closeLogin();
      reset();
    } catch (err) {
      console.error("Error:", err.message);
      setError("Correo o contraseña inválidos.");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const docRef = doc(db, "usuarios", user.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        await setDoc(docRef, {
          email: user.email,
          uid: user.uid,
          nombre: user.displayName || '',
          registradoCon: "google"
        });
      }

      setError('');
      closeLogin();
    } catch (err) {
      console.error("Error Google:", err.message);
      setError("No se pudo iniciar sesión con Google.");
    }
  };

  return (
    <div className="login activeLogin">
      <h2 className="loginTitle">{isRegistering ? "Crear cuenta" : "Iniciar sesión"}</h2>

      <form className="formulary" onSubmit={handleSubmit(onSubmit)}>

        <input
          type="email"
          placeholder="Correo electrónico"
          {...register("email", {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          })}
        />

        <input
          type="password"
          placeholder="Contraseña"
          {...register("password", { required: true, minLength: 6 })}
        />

        {isRegistering && (
          <>
            <input
              type="text"
              placeholder="Nombre"
              {...register("nombre", { required: true })}
            />
            <input
              type="text"
              placeholder="Apellido"
              {...register("apellido", { required: true })}
            />
            <select {...register("tipoDocumento", { required: true })}>
              <option value="">Tipo de documento</option>
              <option value="CC">Cédula de Ciudadanía</option>
              <option value="TI">Tarjeta de Identidad</option>
              <option value="CE">Cédula de Extranjería</option>
            </select>
            <input
              type="text"
              placeholder="Cédula"
              {...register("cedula", {
                required: true,
                pattern: /^[0-9]+$/,
              })}
            />
            <input
              type="text"
              placeholder="Teléfono"
              {...register("telefono", {
                required: true,
                pattern: /^[0-9]+$/,
              })}
            />
            <input
              type="date"
              placeholder="Fecha de nacimiento"
              {...register("fechaNacimiento", { required: true })}
            />
            <select {...register("genero", { required: true })}>
              <option value="">Selecciona tu género</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          </>
        )}

        <button className="btn" type="submit">
          {isRegistering ? "Registrarse" : "Entrar"}
        </button>

        {error && <p className="error">{error}</p>}
        {loginError && <p className="error">{loginError}</p>}

        <button type="button" className="btn google" onClick={handleGoogleLogin}>
          Iniciar sesión con Google
        </button>

        <a href="#" onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate"}
        </a>
      </form>

      <div onClick={closeLogin} className="closeLogin">
        <IoIosCloseCircle className="icon" />
      </div>
    </div>
  );
};

export default Login;
