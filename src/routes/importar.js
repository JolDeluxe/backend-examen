import { Router } from "express";
import { prisma } from "../db.js"; // Corregido
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url"; // Para __dirname en ESM

const router = Router();

// Construye la ruta correcta en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.post("/importarProductos", async (req, res) => {
  try {
    // Asumiendo que tu JSON se llama 'datos.json' y está en la raíz del backend
    const filePath = path.join(__dirname, "../../datos.json"); // Corregido
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const productos = data.products;

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({ error: "No hay productos en el JSON" });
    }

    await prisma.$transaction(async (tx) => {
      // MEJORA: Limpiar datos antiguos para evitar duplicados
      await tx.review.deleteMany({});
      await tx.tag.deleteMany({});
      await tx.image.deleteMany({});
      await tx.dimensions.deleteMany({});
      await tx.meta.deleteMany({});
      await tx.product.deleteMany({});

      for (const p of productos) {
        // Tu lógica original está bien, solo aseguramos los nulos
        const dimensions = await tx.dimensions.create({
          data: {
            width: p.dimensions.width,
            height: p.dimensions.height,
            depth: p.dimensions.depth,
          },
        });

        const meta = await tx.meta.create({
          data: {
            createdAt: new Date(p.meta.createdAt),
            updatedAt: new Date(p.meta.updatedAt),
            barcode: p.meta.barcode,
            qrCode: p.meta.qrCode,
          },
        });

        const producto = await tx.product.create({
          data: {
            title: p.title,
            description: p.description,
            category: p.category,
            price: p.price,
            discountPercentage: p.discountPercentage,
            rating: p.rating,
            stock: p.stock,
            brand: p.brand || null,
            sku: p.sku,
            weight: p.weight,
            warrantyInformation: p.warrantyInformation || null,
            shippingInformation: p.shippingInformation || null,
            availabilityStatus: p.availabilityStatus,
            returnPolicy: p.returnPolicy || null,
            minimumOrderQuantity: p.minimumOrderQuantity,
            thumbnail: p.thumbnail,
            dimensionsId: dimensions.id,
            metaId: meta.id,
          },
        });

        if (p.images?.length) {
          await tx.image.createMany({
            data: p.images.map((url) => ({
              // Sin tipado
              url,
              productId: producto.id,
            })),
          });
        }

        if (p.tags?.length) {
          await tx.tag.createMany({
            data: p.tags.map((t) => ({
              // Sin tipado
              name: t,
              productId: producto.id,
            })),
          });
        }

        if (p.reviews?.length) {
          await tx.review.createMany({
            data: p.reviews.map((r) => ({
              // Sin tipado
              rating: r.rating,
              comment: r.comment,
              date: new Date(r.date),
              reviewerName: r.reviewerName,
              reviewerEmail: r.reviewerEmail,
              productId: producto.id,
            })),
          });
        }
      }
    });

    return res.status(201).json({
      status: "success",
      message: "Productos importados correctamente",
    });
  } catch (error) {
    console.error("❌ Error al importar productos:", error);
    return res.status(500).json({
      error: "Se canceló la importación. No se guardaron datos.",
      details: error.message,
    });
  }
});

export default router;