let mongoose = require('mongoose');


let UserSchema = new mongoose.Schema({
    name:{type:String, required:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true},
    role:{type:String, enum:['user', 'admin', "chef"], default:'user'}

},
{
    timestamps:true,
});



let OrderSchema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
    dishId:{type:mongoose.Schema.Types.ObjectId, ref:"Dish"},
    chefId:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
    status:{type:String, enum:["Order Received", "Preparing", "Out for Delivery", "Delivered"], default:"Order Received"},

},{
    timestamps:true,
});




let DishSchema = new mongoose.Schema({
    name:{type:String, required:true},
price:{type:String, required:true},
    description:{type:String, required:true}
},{
    timestamps:true
});







let User = mongoose.model('User', UserSchema);
let Order = mongoose.model("Order", OrderSchema);
let Dish = mongoose.model("Dish", DishSchema);

module.exports = {User, Order,Dish};