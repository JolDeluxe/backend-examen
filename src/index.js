import express from "express";
import cors from "cors";
import "dotenv/config";
import { prisma } from "./db.js";

// Importa tus rutas
import importRoutes from "./routes/importar.js";
import apiRoutes from "./routes/api.js"; // Crearemos este

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors()); // Permite peticiones del frontend
app.use(express.json()); // Permite a Express entender JSON en el body

// Rutas
app.use("/api", apiRoutes); // Todas tus rutas de API
app.use("/utils", importRoutes); // Ruta para la utilidad de importación

// Arrancar el servidor
const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("🚀 Base de datos conectada");
    app.listen(PORT, () => {
      console.log(`✅ Servidor backend corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ No se pudo conectar a la base de datos", error);
    process.exit(1);
  }
};

startServer();