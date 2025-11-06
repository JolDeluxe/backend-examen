import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

// 1. /api/items?q=:query
router.get("/items", async (req, res) => {
  try {
    const query = req.query.q;

    if (typeof query !== "string") {
      return res.status(400).json({ error: "El parámetro 'q' es requerido" });
    }

    const items = await prisma.product.findMany({
      where: {
        OR: [
          { title: { contains: query } },
          { description: { contains: query } },
          { category: { contains: query } },
        ],
      },
      // Devolvemos solo lo necesario para la lista
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        category: true,
        thumbnail: true,
        rating: true,
      },
    });

    res.json({
      count: items.length,
      items: items,
    });
  } catch (error) {
    res.status(500).json({ error: "Error en el servidor", details: error.message });
  }
});

// 2. /api/items/:id
router.get("/items/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);

    if (isNaN(productId)) {
      return res.status(400).json({ error: "ID de producto inválido" });
    }

    const item = await prisma.product.findUnique({
      where: { id: productId },
      // Incluimos todo para la vista de detalle
      include: {
        dimensions: true,
        meta: true,
        images: true,
        tags: true,
        reviews: true,
      },
    });

    if (!item) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: "Error en el servidor", details: error.message });
  }
});

// 3. /api/addSale (POST)
router.post("/addSale", async (req, res) => {
  try {
    // El frontend debe enviar los datos del producto
    const { productId, title, price, thumbnail } = req.body;

    if (!productId || !title || price === undefined || !thumbnail) {
      return res
        .status(400)
        .json({ error: "Faltan datos de la venta", result: false });
    }

    await prisma.sale.create({
      data: {
        productId: Number(productId),
        title: String(title),
        price: Number(price),
        thumbnail: String(thumbnail),
      },
    });

    res.status(201).json(true); // Devolvemos true
  } catch (error) {
    console.error("Error al registrar venta:", error);
    res.status(500).json(false); // Devolvemos false
  }
});

// 4. /api/sales
router.get("/sales", async (req, res) => {
  try {
    const sales = await prisma.sale.findMany({
      orderBy: {
        saleDate: "desc", // Las más recientes primero
      },
    });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: "Error en el servidor", details: error.message });
  }
});

export default router;