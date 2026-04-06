let express = require('express');

const {Auth} = require('../Middlewares/Auth');

const { User } = require("../Models/model");
var jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const saltRounds = 10;

let User_Router = express.Router();

User_Router.post('/register', async (req, res)=> {
    let { email, password } = req.body;

    try {
        let existUser = await User.findOne({ email });

        if (existUser) return res.json({ message: "User already exists with this email" });

        bcrypt.hash(password, saltRounds, async function (err, hash) {
            if (err) {
                return res.json({ message: err.message });
            }
            let newUser = new User({ ...req.body, password: hash });

            await newUser.save();

            res.json({ success: true, message: "User Registered Successfully" });
        });


    } catch (error) {
        res.json({ success: false, message: error.message });
    }

} );



User_Router.post('/login', async(req, res)=> {
    let { email, password } = req.body;
    try {

        let existUser = await User.findOne({ email });

        if (!existUser) return res.json({ success: false, message: "User Not Found ,Please Register first" });

        bcrypt.compare(password, existUser.password, function (err, result) {
            if (err) {
                return res.json({ success: false, message: err.message });
            }
            if (!result) return res.json({ success: false, message: "Invalid Password" });

            let accessToken = jwt.sign({
                id:existUser._id, 
                role:existUser.role
                },
                process.env.ACCESS_TOKEN, 
                { expiresIn: "10m" }
            );
            let refreshToken = jwt.sign({
                id:existUser._id, 
                role:existUser.role
            }, 
            process.env.REFRESH_TOKEN, 
            { expiresIn: "7d" });


            res.cookie("accessToken", accessToken,{
                httpOnly:true,
                secure:false,
                maxAge:15 * 60 * 1000
            });
            res.cookie("refreshToken", refreshToken,{
                httpOnly:true,
                secure:false,
                maxAge:7 * 24 * 60 * 60 * 1000
            });

            res.json({success:true, message:"User Logged In Successfully"});

        });

    } catch (error) {

        res.json({success:false, message:error.message});

    }
} );


User_Router.post("/logout", Auth("user", "admin"), async (req,res)=>{
    try {
        res.clearCookie("accessToken",{
            httpOnly: true,
            secure:false,
        });
        res.clearCookie("refreshToken",{
            httpOnly: true,
            secure:false
        });
        res.json({ success: true, message: "Logout successfully" });
    } catch (error) {

        res.json({ success: false, message: error.message });
        
    }
}
);





module.exports = User_Router;
