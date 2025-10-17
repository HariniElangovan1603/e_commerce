import express from "express";
import { client } from "../models/mongodb.js";
import { ObjectId } from "mongodb";
import users, { getUser } from "./users.js";

const product = express.Router();

product.get("/", async (req, res) => {

  const db = client.db("ecommerce")
  const coll = db.collection("product")
  let items = await coll.find().toArray()
  // console.log(items)
  items = await Promise.all(
    items.map(async (val) => {
      if (val.userid == null) {
        const user = await getUser(val.userid, db);
        val.user = user;
        val.userid = user?.id || val.user;
      }
      return val;

    })

  );

  res.send(items);


});


product.get("/:id", async (req, res) => {
  const id = req.params.id;
  const db = client.db("ecommerce");
  const coll = db.collection("product");
  const item = await coll.findOne({ _id: new ObjectId(id) });
  res.send(item)

});

export async function getproduct(id, db) {
  const coll = db.collection("product");
  const item = await coll.findOne({ _id: new ObjectId(id) })
  return item;
}


product.post("/", async (req, res) => {
  const db = client.db("ecommerce");
  const coll = db.collection("product");

  const newProduct = {
    ...req.body,
    userid: req.body.userid || req.body.user._id||null
  };

  const result = await coll.insertOne(newProduct);
res.send(result)
  res.status(201).json({
    message: "Product created",
    productId: newProduct.insertedId,
    userid: newProduct.userid
  });
});



product.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userid = { ...req.body ,userid: req.body.userid || req.body.user._id||nulluser};
    delete updateData._id; // prevent immutable _id error

    const db = client.db("ecommerce");
    const coll = db.collection("product");

    const result = await coll.updateOne(
      { _id: new ObjectId(id) },
      { $set: userid }
    );

   res.status(201).json({
    message: "Product updated",

    userid: userid
  });
  } catch (err) {
    console.error("Update failed:", err);
    res.status(500).send("Update failed");
  }
});

// product.put("/", async (req, res) => {
//   const db = client.db("ecommerce");
//   const coll = db.collection("product");
//   const { id } = req.params;
//   const result = await coll.updateOne(
//       { _id: new ObjectId(id) },
//       { $set: updateData }
//     );


//   const newProduct = {
//     ...req.body,
//     userid: req.body.userid || req.body.user._id||null
//   };

//   const result = await coll.insertOne(newProduct);

//   res.status(201).json({
//     message: "Product created",
//     productId: result.insertedId,
//     userid: newProduct.userid
//   });
// });




product.delete("/:id", async (req, res) => {

  const { id } = req.params;
  const db = client.db("ecommerce");
  const coll = db.collection("product");

  const result = await coll.deleteOne({ _id: new ObjectId(id) });


  res.status(200).json({ message: "Product deleted" });

});

export default product;
