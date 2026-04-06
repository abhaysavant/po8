let dotenv = require('dotenv');
dotenv.config();
let express = require('express');
let cors = require('cors');

const User_Router = require('./Routes/UserRoutes');
const Dish_Router = require('./Routes/DishRoutes');
const Order_Router = require('./Routes/OrderRoutes');
const ConnectDataBase = require('./Config/MongoDBConfig');
var cookieParser = require('cookie-parser');

let app = express();
let Port = process.env.PORT;
app.use(express.json());
app.use(cors({
    origin:"*",
    credentials:true
}))
app.use(cookieParser())


app.get('/test',(req,res)=>{
    console.log("test route hit")
    res.json({"message":"test route hit"})
});

app.use('/user', User_Router);
app.use("/dish", Dish_Router);
app.use("/order", Order_Router);


app.listen(Port,()=>{
    ConnectDataBase();
console.log(`Server is running on port 5000`);
})