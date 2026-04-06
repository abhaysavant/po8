let express = require('express');
const { Auth } = require('../Middlewares/Auth');
const { Order } = require("../Models/model");
let nodemailer = require("nodemailer");
const { User } = require("../Models/model");


let Order_Router = express.Router();

Order_Router.post("/place", Auth("user"), async (req,res)=>{
    let {dishId} = req.body;

    try {
        let chefs = await User.find({role:"admin"});
        if(chefs.length === 0){
return res.json({success:false, message:"no chef available"});

        }

        let randomChef = chefs[Math.floor(Math.random()*chefs.length)];

        let newOrder = new Order({userId:req.id, dishId, chefId:randomChef._id});
        await newOrder.save();


        let user = await User.findById(req.id);
        
        let transporter = nodemailer.createTransport({
            service:"gmail",
            auth:{
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            }
        });

        let info = await transporter.sendMail({
            from:`Dish Booking <${process.env.EMAIL_USER}>`,
            to: user.email,
             subject: "Order Placed Successfully",
            html: `
                <h2>Order Confirmed ✅</h2>
                <p>Your order has been placed successfully.</p>

                <h3>Order Details:</h3>
                <ul>
                    <li><b>Order ID:</b> ${newOrder._id}</li>
                    <li><b>Status:</b> ${newOrder.status}</li>
                </ul>

                <p>Our chef has started working on your order 👨‍🍳</p>
                <p>Thank you for ordering with us ❤️</p>
            `,
        });

        console.log("Order Mail Sent:", info.messageId);

        return res.json({success:true, message:"Order Placed Successfully", newOrder});
        
        
        
    } catch (error) {
        return res.json({success:false,message:error.message});
    }
});




Order_Router.get("/myOrder", Auth("user" ), async (req,res)=>{
    try {
        let orders = await Order.find({userId:req.id});

res.json({success:true, message:"Orders Fetched Successfully", orders});
    } catch (error) {
        return res.json({success:false , message:error.message});
    }
});




Order_Router.get("/assignedOrder", Auth("admin"), async (req,res)=>{
    try {

        let orders = await Order.find({chefId:req.id});

res.json({success:true,message:"Orders Fetched Successfully", orders });

    } catch (error) {
        res.json({success:false, message:error.message});
    }
}
);
Order_Router.post("/updateOrderStatus", Auth("admin"), async(req,res)=>{
    try {
        let {orderId, status} = req.body;

        let order = await Order.findById(orderId);

if(!order) return res.json({success:false, message:"Order not found"});

        order.status = status;
        await order.save();

if(status === "Delivered"){
            let user = await User.findById(order.userId);

            let transporter = nodemailer.createTransport({
                service:"gmail",
                auth:{
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS,
                }
            });

             let info = await transporter.sendMail({
                from: `Dish Booking <${process.env.EMAIL_USER}>`,
                to: user.email,
                subject: "Order Delivered Successfully",
                html: `
                    <h2>Order Delivered 🎉</h2>
                    <p>Your order has been successfully delivered.</p>
                    
                    <h3>Order Details:</h3>
                    <ul>
                        <li><b>Order ID:</b> ${order._id}</li>
                        <li><b>Status:</b> ${order.status}</li>
                    </ul>

                    <p>Thank you for ordering with us ❤️</p>
                `,
            });

            console.log("Email Sent:", info.messageId);
        }

        return res.json({success:true, message:"Order Status Updated Successfully" , order});

    } catch (error) {
        return res.json({success:false, message:error.message});
    }
});


module.exports = Order_Router;