// src/components/inventory/Inventario.jsx
import React, { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import "./Inventario.css";

const Inventario = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // producto seleccionado para modal
  const [editando, setEditando] = useState(false);
  const [editValues, setEditValues] = useState({ precio: "", stock: "" });

  const fetchProductos = async () => {
    setLoading(true);
    try {
      const col = collection(db, "productos");
      const snap = await getDocs(col);
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProductos(items);
    } catch (err) {
      console.error("Error fetching productos:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const openModal = (prod) => {
    setSelected(prod);
    setEditValues({ precio: prod.precio ?? "", stock: prod.stock ?? "" });
    setEditando(false);
  };

  const closeModal = () => {
    setSelected(null);
    setEditValues({ precio: "", stock: "" });
    setEditando(false);
  };

  const handleInlineChange = (id, field, value) => {
    setProductos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const saveInline = async (prod) => {
    try {
      const ref = doc(db, "productos", prod.id);
      await updateDoc(ref, {
        stock: Number(prod.stock),
        precio: Number(prod.precio),
      });
      fetchProductos();
    } catch (err) {
      console.error("Error actualizando producto:", err);
    }
  };

  const saveFromModal = async () => {
    try {
      const ref = doc(db, "productos", selected.id);
      await updateDoc(ref, {
        stock: Number(editValues.stock),
        precio: Number(editValues.precio),
      });
      await fetchProductos();
      closeModal();
    } catch (err) {
      console.error("Error actualizando desde modal:", err);
    }
  };

  if (loading) return <p className="perfilcontainer">Cargando inventario...</p>;

  return (
    <div className="perfilcontainer">
      <h2 className="perfilTitle">Inventario</h2>

      <div className="perfilForm">
        {productos.map((p) => (
          <div
            key={p.id}
            className="perfilGroup"
            style={{ display: "flex", gap: "12px", alignItems: "center" }}
          >
            <img
              src={p.imagen}
              alt={p.nombre}
              style={{
                width: 80,
                height: 80,
                objectFit: "cover",
                borderRadius: 6,
              }}
            />
            <div style={{ flex: 1 }}>
              <strong>{p.nombre}</strong>
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                <input
                  type="number"
                  value={p.precio}
                  onChange={(e) =>
                    handleInlineChange(p.id, "precio", e.target.value)
                  }
                  style={{ width: 110, padding: 6 }}
                  readOnly // no se puede editar directamente
                />
                <input
                  type="number"
                  value={p.stock}
                  onChange={(e) =>
                    handleInlineChange(p.id, "stock", e.target.value)
                  }
                  style={{ width: 110, padding: 6 }}
                  readOnly // no se puede editar directamente
                />
                <button className="btn" onClick={() => openModal(p)}>
                  Ver
                </button>
              </div>
              {Number(p.stock) < 20 && (
                <small style={{ color: "crimson" }}>
                  Stock bajo: {p.stock}
                </small>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal simple */}
      {selected && (
        <div className="invModalOverlay">
          <div className="invModal">
            <div className="modalLeft">
              <img
                src={selected.imagen}
                alt={selected.nombre}
              />
            </div>
            <div className="modalRight">
              <h3 className="modalTitle">{selected.nombre}</h3>
              <p>{selected.descripcion}</p>

              <div className="field">
                <span>Precio:</span>
                {!editando ? (
                  <div>
                    <strong>${selected.precio}</strong>
                  </div>
                ) : (
                  <input
                    type="number"
                    value={editValues.precio}
                    onChange={(e) =>
                      setEditValues((v) => ({ ...v, precio: e.target.value }))
                    }
                  />
                )}
              </div>

              <div className="field">
                <span>Stock:</span>
                {!editando ? (
                  <div>
                    <strong>{selected.stock}</strong>
                  </div>
                ) : (
                  <input
                    type="number"
                    value={editValues.stock}
                    onChange={(e) =>
                      setEditValues((v) => ({ ...v, stock: e.target.value }))
                    }
                  />
                )}
              </div>

              <div className="modalActions">
                {!editando ? (
                  <button className="btn btn-edit" onClick={() => setEditando(true)}>
                    Editar
                  </button>
                ) : (
                  <>
                    <button className="btn btn-save" onClick={saveFromModal}>
                      Guardar
                    </button>
                    <button
                      className="btn btn-cancel"
                      onClick={() => setEditando(false)}
                    >
                      Cancelar
                    </button>
                  </>
                )}
                <button className="btn btn-close" onClick={closeModal}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventario;
