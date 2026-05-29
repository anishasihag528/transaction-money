const userModel = require("../model/user.model.js")
const jwt = require("jsonwebtoken")
const emailService = require("../services/email.service.js")
const tokenBlacklistModel = require("../model/blacklist.model.js")



// register controller
async function userRegisterController(req, res){
    const {email, password, name} = req.body

    const isExists = await userModel.findOne({email:email})

    if(isExists){
        return res.status(422)
        .json({message:"user already exist with email",
            status:"failed"
        })
    }

    const user = await userModel.create({
        email, password, name
    })

    const token = jwt.sign({userID:user._id}, process.env.SECRET_KEY, {expiresIn:"3d"})

    res.cookie("token",token)

    res.status(201).json({
        user:{
            _id: user._id,
            email:user.email,
            name: user.name
        },
        token
    })

    await emailService.sendRegistrationEmail(user.email, user.name)
}

//login controller 
async function userLoginController(req, res){
    const {email, password} = req.body

    const user = await userModel.findOne({email}).select("+password")

    if(!user){
        return res.status(401)
        .json({
            message: "email or password is INVALID"
        })
    }

    const isValidPassword = await user.comparePassword(password)

    if(!isValidPassword){
         return res.status(401)
        .json({
            message: "email or password is INVALID"
        })
    }

    const token = jwt.sign({userID:user._id}, process.env.SECRET_KEY, {expiresIn:"3d"})

    res.cookie("token",token)

    res.status(200).json({
        user:{
            _id: user._id,
            email:user.email,
            name: user.name
        },
        token
    })


}

//logout controller 
async function userLogoutController(req, res){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(401)
        .json({
            message: "token not found"
        })
    }

   res.cookie("token","")

   await tokenBlacklistModel.create({
    token:token
})

    res.status(200).json({
        message: "logout successfully"
    })
    
    
}



module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
}