import { Router, type Request, type Response } from "express";
import { prisma } from "../../db";
import fs from "fs";
import path from "path";
const router = Router();

router.post("/importarProductos", async (req: Request, res: Response) => {
  try {
    const filePath = path.join(
      __dirname,
      "../../utils/products2ddoExamen.json"
    );
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const productos = data.products;

    if (!Array.isArray(productos) || productos.length === 0) {
      return res.status(400).json({ error: "No hay productos en el JSON" });
    }

    await prisma.$transaction(async (tx) => {
      for (const p of productos) {
        const dimensiones = await tx.dimensions.create({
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
            warrantyInformation: p.warrantyInformation,
            shippingInformation: p.shippingInformation,
            availabilityStatus: p.availabilityStatus,
            returnPolicy: p.returnPolicy,
            minimumOrderQuantity: p.minimumOrderQuantity,
            thumbnail: p.thumbnail,
            dimensionsId: dimensiones.id,
            metaId: meta.id,
          },
        });

        if (p.images?.length) {
          await tx.image.createMany({
            data: p.images.map((url: string) => ({
              url,
              productId: producto.id,
            })),
          });
        }

        if (p.tags?.length) {
          await tx.tag.createMany({
            data: p.tags.map((t: string) => ({
              name: t,
              productId: producto.id,
            })),
          });
        }

        if (p.reviews?.length) {
          await tx.review.createMany({
            data: p.reviews.map((r: any) => ({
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
    });
  }
});

export default router;