
import { createOrder } from "../models/orderModel.js";

const VALID_FLAVOURS = [
  "Berry Bomb",
  "Lime Shock",
  "Orange Riot",
  "Mango Mad",
];

export const placeOrder = async (req, res) => {
  try {
    const { customer_name, phone, items } = req.body;

    // Validate customer details
    if (
      !customer_name ||
      typeof customer_name !== "string" ||
      customer_name.trim().length < 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid customer name.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(String(phone))) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit Indian mobile number.",
      });
    }

    // Validate items
    if (
      !Array.isArray(items) ||
      items.length < 1 ||
      items.length > VALID_FLAVOURS.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one valid flavour.",
      });
    }

    const seenFlavours = new Set();
    const validatedItems = [];

    for (const item of items) {
      const { flavour, quantity } = item;

      if (!VALID_FLAVOURS.includes(flavour)) {
        return res.status(400).json({
          success: false,
          message: `Invalid flavour: ${flavour}`,
        });
      }

      if (seenFlavours.has(flavour)) {
        return res.status(400).json({
          success: false,
          message: "Each flavour should appear only once.",
        });
      }

      seenFlavours.add(flavour);

      const orderQuantity = Number(quantity);

      if (
        !Number.isInteger(orderQuantity) ||
        orderQuantity < 1 ||
        orderQuantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${flavour}.`,
        });
      }

      validatedItems.push({
        flavour,
        quantity: orderQuantity,
      });
    }

    // Calculate total on the server
    const pricePerCan = 49;

    const totalQuantity = validatedItems.reduce(
      (total, item) => total + item.quantity,
      0
    );

    if (totalQuantity > 100) {
      return res.status(400).json({
        success: false,
        message: "Total order quantity cannot exceed 100 cans.",
      });
    }

    const total_amount = totalQuantity * pricePerCan;

    // Save order and all its items
    const result = await createOrder({
      customer_name: customer_name.trim(),
      phone: String(phone),
      items: validatedItems,
      total_amount,
    });

    return res.status(201).json({
      success: true,
      message: "Your GULLY POP order has been placed successfully!",
      order: {
        id: result.insertId,
        customer_name: result.customer_name,
        items: result.items,
        total_quantity: totalQuantity,
        total_amount,
        status: "New",
      },
    });
  } catch (error) {
    console.error("Place Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while placing your order.",
    });
  }
};
