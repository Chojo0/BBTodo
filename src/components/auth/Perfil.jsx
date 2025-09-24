import { useEffect, useState } from "react";
import { auth, db } from "../../firebase/config";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import "./Login.css"; // Asegúrate de tener este archivo con extensión .scss

const Perfil = () => {
  const [usuario, setUsuario] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    tipoDocumento: "",
    numeroDocumento: "",
    telefono: "",
    fechaNacimiento: "",
    genero: ""
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        try {
          const ref = doc(db, "usuarios", user.uid);
          const snap = await getDoc(ref);

          if (snap.exists()) {
            const data = snap.data();
            setUsuario(data);
            setForm({
              nombre: data.nombre || "",
              apellido: data.apellido || "",
              tipoDocumento: data.tipoDocumento || "",
              numeroDocumento: data.numeroDocumento || "",
              telefono: data.telefono || "",
              fechaNacimiento: data.fechaNacimiento || "",
              genero: data.genero || ""
            });
          }
        } catch (error) {
          console.error("Error al obtener usuario:", error);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if ((name === "numeroDocumento" || name === "telefono") && !/^\d*$/.test(value)) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuardar = async () => {
    try {
      const ref = doc(db, "usuarios", firebaseUser.uid);
      await updateDoc(ref, form);
      setUsuario((prev) => ({ ...prev, ...form }));
      setEditando(false);
    } catch (err) {
      console.error("Error al actualizar perfil:", err.message);
    }
  };

  if (loading) return <p className="perfilcontainer">Cargando...</p>;
  if (!firebaseUser || !usuario) return <p className="perfilcontainer">Inicia sesión para ver tu perfil.</p>;

  return (
    <div className="profile-container">
      <h2 className="profile-title">Mis Datos</h2>
      
      <div className="profile-section">
        <h3>Datos Personales</h3>
        <div className="profile-grid">
          <div className="form-group">
            <label>Primer Nombre</label>
            <input type="text" name="nombre" value={form.nombre} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Segundo Nombre</label>
            <input type="text" name="segundoNombre" value={form.segundoNombre || ''} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Primer Apellido</label>
            <input type="text" name="apellido" value={form.apellido} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Segundo Apellido</label>
            <input type="text" name="segundoApellido" value={form.segundoApellido || ''} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Fecha de Nacimiento</label>
            <input type="date" name="fechaNacimiento" value={form.fechaNacimiento} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Género</label>
            <select name="genero" value={form.genero} onChange={handleChange} disabled={!editando}>
              <option value="">Selecciona</option>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
        </div>
      </div>

      <div className="profile-section">
        <h3>Documentación</h3>
        <div className="profile-grid">
          <div className="form-group">
            <label>Tipo de Documento</label>
            <select name="tipoDocumento" value={form.tipoDocumento} onChange={handleChange} disabled={!editando}>
              <option value="">Selecciona</option>
              <option value="CC">Cédula de Ciudadanía</option>
              <option value="CE">Cédula de Extranjería</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Número de Documento</label>
            <input type="text" name="numeroDocumento" value={form.numeroDocumento} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Fecha Expedición</label>
            <input type="date" name="fechaExpedicion" value={form.fechaExpedicion || ''} onChange={handleChange} disabled={!editando} />
          </div>
        </div>
      </div>

      <div className="profile-section">
        <h3>Información de Contacto</h3>
        <div className="profile-grid">
          <div className="form-group">
            <label>Correo Electrónico</label>
            <input type="email" value={usuario.email} disabled />
          </div>
          
          <div className="form-group">
            <label>Teléfono</label>
            <input type="text" name="telefono" value={form.telefono} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Celular</label>
            <input type="text" name="celular" value={form.celular || ''} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Dirección</label>
            <input type="text" name="direccion" value={form.direccion || ''} onChange={handleChange} disabled={!editando} />
          </div>
          
          <div className="form-group">
            <label>Municipio</label>
            <input type="text" name="municipio" value={form.municipio || ''} onChange={handleChange} disabled={!editando} />
          </div>
        </div>
      </div>

      <div className="profile-actions">
        {!editando ? (
          <button className="edit-btn" type="button" onClick={() => setEditando(true)}>
            Editar Información
          </button>
        ) : (
          <button className="save-btn" type="button" onClick={handleGuardar}>
            Guardar Cambios
          </button>
        )}
      </div>
    </div>
  );
};

export default Perfil;
