import express from "express";
import { getMedicines } from "../controllers/MedicineController.js";

const productRoute = express.Router();

productRoute.get('/', getMedicines)

export default productRoute;