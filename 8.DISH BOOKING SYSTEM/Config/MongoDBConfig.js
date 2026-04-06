const mongoose = require("mongoose");

async function ConnectDataBase(){
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Database Connected");
    } catch (error) {
        console.log({message:error.message});
    }
}

module.exports = ConnectDataBase;