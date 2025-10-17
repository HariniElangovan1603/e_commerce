import express from 'express';
import { client } from '../models/mongodb.js';
import { ObjectId } from 'mongodb';
import bcrypt from 'bcrypt';


const users = express.Router();

users.get("/",async(req,res)=>{
   const db=client.db("ecommerce");
   const collec=db.collection("users");
   const com=await collec.find().toArray()
   res.send(com);
   return com;
})


users.get("/:id", async (req, res) => {
    const id = req.params.id;
    const db = client.db("ecommerce");
    const coll = db.collection("users");
    const user = await coll.findOne({ _id: new ObjectId(id) });
    res.send(user);
});

export async function getUser(id, db) {
    const coll = db.collection("users");
    console.log(id)
    const user = await coll.findOne({ _id: new ObjectId(id) });
    return user
}


users.post('/', async (req, res) => {
    const user = req.body;
    const db = client.db("ecommerce");
    const coll = db.collection("users");
    user.password = await bcrypt.hash(user.password, 10);
    
    await coll.insertOne(user);
    res.send(user);


});

users.post("/signin", async (req, res) => {
    const user = await req.body
    const db = client.db("ecommerce");
    const coll = db.collection("users");

    const foundUser = await coll.findOne({ "email": user.email,"userid" :user._id});

    if (!foundUser) {
        return res.send({ message: "User not found" });
    }

    const match = await bcrypt.compare(user.password, foundUser.password);

    if (!match) {
        return res.send({ message: "Invalid users details" });
    }

    res.send({ message: "Login successful", user: foundUser });
});


export default users;