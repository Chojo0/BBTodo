const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

// Configurar el transporte con Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "j2017asc@gmail.com", 
    pass: "TU_CONTRASEÑA_DE_APLICACION", 
  },
});

// Cloud Function: escucha cambios en productos
exports.notificarStockBajo = functions.firestore
  .document("productos/{productoId}")
  .onUpdate(async (change, context) => {
    const nuevoValor = change.after.data();

    if (nuevoValor.stock < 20) {
      const mailOptions = {
        from: "TU_CORREO@gmail.com",
        to: "DESTINATARIO@gmail.com", // 🔹 a dónde llegará el aviso
        subject: "⚠️ Stock Bajo",
        text: `El producto "${nuevoValor.nombre}" tiene solo ${nuevoValor.stock} unidades en inventario.`,
      };

      try {
        await transporter.sendMail(mailOptions);
        console.log("Correo enviado: Stock bajo");
      } catch (error) {
        console.error("Error al enviar correo:", error);
      }
    }
  });
