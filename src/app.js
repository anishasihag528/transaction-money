const express = require('express')
const cookieParser = require('cookie-parser');

//routes -> require
const authrouter = require('./routes/auth.route.js');
const accountrouter = require('./routes/account.route.js')
const transactionrouter = require('./routes/transaction.route.js')

const app = express();


app.use(express.json());
app.use(cookieParser());

app.get("/",(req,res)=>{
    res.send("backend service is up and running")
})

//use routes
app.use("/api/auth", authrouter)
app.use("/api/accounts",accountrouter)
app.use("/api/transactions", transactionrouter)



module.exports = app