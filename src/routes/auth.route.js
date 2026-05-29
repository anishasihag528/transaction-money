const express = require("express")
const authController = require("../controllers/auth.controller.js")

const router = express.Router()



router.post("/register",authController.userRegisterController)

router.post("/login", authController.userLoginController)

// POST /api/v1/auth/logout
router.post("/logout",authController.userLogoutController)
module.exports = router