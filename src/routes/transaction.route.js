const express = require("express");
const authMiddleware = require("../middleware/auth.middleware.js")
const transactioncontroller = require("../controllers/transaction.controller.js")

const Router = express.Router();

Router.post("/", authMiddleware.authMiddleware, transactioncontroller.createTransaction)

Router.post("/system/initial-funds", authMiddleware.authSystemUserMiddelware , transactioncontroller.createInitialFundsTransaction)

module.exports = Router;