let express = require('express');
const { Auth } = require('../Middlewares/Auth');
const { Dish } = require("../Models/model");


let Dish_Router = express.Router();

Dish_Router.post("/create_dish", Auth("admin"), async (req, res) => {
    let { name } = req.body
    try {
        let existDish = await Dish.findOne({ name });
        if (existDish) return res.json({
            success: false, 
            message: "Dish Already Exist" 
        });

        let newDish = new Dish({ ...req.body });
        await newDish.save();
        return res.json({
            success: true,
            message: "Dish Added Successfully"
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });

    }
});


Dish_Router.get("/get_dishes", async (req, res) => {
    try {
        let dishes = await Dish.find();
        return res.json({
            success: true,
            dishes
        });
    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
});


Dish_Router.delete("/delete_dish/:id", Auth("admin"), async (req, res) => {
    try {
        let id = req.params.id;

        let dish = await Dish.findByIdAndDelete(id);


        if (!dish) return res.json({ success: false, message: "Dish Not Found" });

        return res.json({
            success: true,
            message: "Dish Deleted Successfully"
        });

    } catch (error) {
        return res.json({
            success: false,
            message: error.message
        });
    }
});



module.exports = Dish_Router;