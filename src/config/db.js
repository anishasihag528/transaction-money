const mongoose = require("mongoose")
require("dotenv").config();


function connectToDB() {
    console.log("MONGO_URI:", process.env.MONGO_URI);
    mongoose.connect(process.env.MONGO_URI, {family: 4})
        .then(() => {
            console.log("server is connected to db")
        })
        .catch((err) => {
            console.log(err)
            process.exit(1)
        })
}

module.exports = connectToDB