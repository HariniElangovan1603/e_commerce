import express from 'express';
import cors from 'cors';
import { client } from './models/mongodb.js';
import users from './routes/users.js';
import product from './routes/product.js';
import cart from './routes/cart.js';


const app = express();
app.use(express.json());
app.use(cors());
await client.connect();
app.use("/users", users)
app.use("/product",product)
app.use("/cart",cart)

app.get("/", (req, res) => {
    res.send("e_commerce_page");
});

app.listen(3002,()=>{ console.log("http://localhost:3002")});


