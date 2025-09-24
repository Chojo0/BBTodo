import React from 'react';
import { useForm } from 'react-hook-form';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, db } from '../../firebase/config';
import './Login.css';

const Register = () => {
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm();

  const crearCuenta = async (data) => {
    const {
      nombre, apellido, email, password,
      cedula, telefono, tipoDocumento,
      fechaNacimiento, genero
    } = data;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "usuarios", user.uid), {
        nombre,
        apellido,
        email,
        cedula,
        telefono,
        tipoDocumento,
        fechaNacimiento,
        genero,
        uid: user.uid
      });

      console.log("Cuenta creada y datos guardados:", user.email);
      reset();
    } catch (error) {
      console.error("Error al crear la cuenta:", error.message);
    }
  };

  const password = watch("password");

  return (
    <div className="register-container">
      <h2>Crear cuenta</h2>
      <form className="formulary" onSubmit={handleSubmit(crearCuenta)}>

        <input
          type="email"
          placeholder="E-Mail"
          {...register("email", {
            required: "El correo es obligatorio",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Correo inválido"
            }
          })}
        />
        {errors.email && <span>{errors.email.message}</span>}

        <input
          type="password"
          placeholder="Contraseña"
          {...register("password", {
            required: "La contraseña es obligatoria",
            minLength: {
              value: 6,
              message: "Mínimo 6 caracteres"
            }
          })}
        />
        {errors.password && <span>{errors.password.message}</span>}

        <input
          type="password"
          placeholder="Confirmar Contraseña"
          {...register("confirmPassword", {
            validate: value => value === password || "Las contraseñas no coinciden"
          })}
        />
        {errors.confirmPassword && <span>{errors.confirmPassword.message}</span>}

        <input type="text" placeholder="Nombre" {...register("nombre", { required: true })} />
        <input type="text" placeholder="Apellido" {...register("apellido", { required: true })} />

        <input
          type="text"
          placeholder="Teléfono"
          {...register("telefono", {
            required: true,
            pattern: {
              value: /^[0-9]+$/,
              message: "Solo se permiten números"
            }
          })}
        />
        {errors.telefono && <span>{errors.telefono.message}</span>}

        <select {...register("tipoDocumento", { required: true })}>
          <option value="">Tipo de documento</option>
          <option value="CC">Cédula de Ciudadanía</option>
          <option value="TI">Tarjeta de Identidad</option>
          <option value="CE">Cédula de Extranjería</option>
        </select>

        <input
          type="text"
          placeholder="Cédula de Ciudadanía"
          {...register("cedula", {
            required: true,
            pattern: {
              value: /^[0-9]+$/,
              message: "Solo se permiten números"
            }
          })}
        />
        {errors.cedula && <span>{errors.cedula.message}</span>}

        <input
          type="date"
          placeholder="Fecha de Nacimiento"
          {...register("fechaNacimiento", { required: true })}
        />

        <select {...register("genero", { required: true })}>
          <option value="">Selecciona tu género</option>
          <option value="Masculino">Masculino</option>
          <option value="Femenino">Femenino</option>
          <option value="Otro">Otro</option>
        </select>

        <button className="btn" type="submit">Registrarse</button>
      </form>
    </div>
  );
};

export default Register;
