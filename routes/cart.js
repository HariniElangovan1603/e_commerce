import express from "express";
import { client } from "../models/mongodb.js";
import { ObjectId } from "mongodb";
import users from "./users.js";

const cart = express.Router();

// Get all cart items
cart.get("/", async (req, res) => {
  const db = client.db("ecommerce");
  const coll = db.collection("cart");
 
  try {
    const items = await coll.find().toArray();
    res.status(200).json(items);
  } catch (error) {
    console.error("Fetch all cart items error:", error);
    res.status(500).json({ error: "Failed to fetch cart items" });
  }
});

// Get single cart item by ID
cart.get("/:id", async (req, res) => {
  const { id } = req.params;
  const db = client.db("ecommerce");
  const coll = db.collection("cart");

  try {
    const item = await coll.findOne({ _id: new ObjectId(id) });
    if (!item) {
      return res.status(404).json({ error: "Cart item not found" });
    }
    res.status(200).json(item);
  } catch (error) {
    console.error("Fetch cart item error:", error);
    res.status(500).json({ error: "Failed to fetch cart item" });
  }
});

// Get all cart items by user ID
cart.get("/user/:userId", async (req, res) => {
  const { userId } = req.params;
  const db = client.db("ecommerce");
  const coll = db.collection("cart");

  try {
    const items = await coll.find({ userId }).toArray();
    res.status(200).json(items);
  } catch (error) {
    console.error("Fetch user cart error:", error);
    res.status(500).json({ error: "Failed to fetch user cart" });
  }
});

// Add to cart
cart.post("/", async (req, res) => {
  const db = client.db("ecommerce");
  const coll = db.collection("cart");
  const { user, product } = req.body;

  if (!user || !product?._id) {
    return res.status(400).json({ error: "Invalid input data" });
  }

  try {
    const newCartItem = {
      title: product.title,
      image: product.image,
      price: product.price,
      userId: user,
      productId: product._id,
      updatedAt: new Date(),
    };

    const result = await coll.insertOne(newCartItem);
    res.status(201).json({
      message: "Added to cart",
      cartId: result.insertedId,
      ...newCartItem,
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ error: "Failed to add to cart" });
  }
});

// ✅ Toggle cart item (Add if not exists, remove if exists)
cart.post("/toggle", async (req, res) => {
  const db = client.db("ecommerce");
  const coll = db.collection("cart");
  const { user, product } = req.body;

  if (!user || !product?._id) {
    return res.status(400).json({ error: "Invalid input data" });
  }

  try {
    const existing = await coll.findOne({
      userId: user,
      productId: product._id,
    });

    if (existing) {
      await coll.deleteOne({ _id: existing._id });
      return res.status(200).json({
        removed: true,
        message: "Removed from cart",
        productId: product._id,
        user,
      });
    } else {
      const newCartItem = {
        title: product.title,
        image: product.image,
        price: product.price,
        userId: user,
        productId: product._id,
        createdAt: new Date()
      };
      const result = await coll.insertOne(newCartItem);
      return res.status(201).json({
        added: true,
        message: "Added to cart",
        productId: product._id,
        user,
        cartId: result.insertedId.toString(),
      });
    }
  } catch (error) {
    console.error("Toggle cart error:", error);
    res.status(500).json({ error: "Failed to toggle cart" });
  }
});

// Delete single cart item by ID
cart.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const db = client.db("ecommerce");
  const coll = db.collection("cart");

  try {
    const result = await coll.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }
    res.status(200).json({ message: "Removed from cart" });
  } catch (error) {
    console.error("Delete cart item error:", error);
    res.status(500).json({ error: "Failed to remove from cart" });
  }
});

// Delete all cart items
cart.delete("/", async (req, res) => {
  const db = client.db("ecommerce");
  const coll = db.collection("cart");

  try {
    const result = await coll.deleteMany({});
    res
      .status(200)
      .json({ message: `Deleted ${result.deletedCount} items from cart` });
  } catch (error) {
    console.error("Delete all cart items error:", error);
    res.status(500).json({ error: "Failed to delete all cart items" });
  }
});

export default cart;
