const express = require("express")
const authMiddleware = require("../middleware/auth.middleware.js")
const accountController = require("../controllers/account.controller.js")


const router = express.Router()


/**
 * create-> api (POST -> /api/accounts/)
 */
router.post("/",authMiddleware.authMiddleware,accountController.CreateAccountController)

/**
 * GET /api/account
 * GET all account of the logged-in user
 * protected Route
 */
router.get("/", authMiddleware.authMiddleware, accountController.getUserAccountController)

/**
 * - GET /api/account/balance/:accountId
 */
router.get("/balance/:accountId", authMiddleware.authMiddleware, accountController.getAccountBalanceController)


module.exports = router

