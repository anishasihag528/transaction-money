const userModel = require("../model/user.model.js")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../model/blacklist.model.js")

/**
 * read token from cookies
 * verify using jwt
 * find user in Db
 * attach req
 * continue next
 */
async function authMiddleware(req, res,next){
    //get tokken from cookies
        const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ];

        if(!token){
              return res.status(401)
              .json({
                message:"unauthorised -> token not found"
              })
        }
        
        const isBlacklisted = await tokenBlacklistModel.findOne({token:token})
        
        if(isBlacklisted){
            return res.status(401)
            .json({
                message:"unauthorized access, token is invalid"
            })
        }

    try {
        //verify
        const decode = jwt.verify(token,process.env.SECRET_KEY)

        //find 
        const user = await userModel.findById(decode.userID)

        //attach req 
        req.user = user 

        //continue next 
        return next()

    } catch (error) {
        return res.status(401)
        .json({
            message:"unauthorized access, token is invalid"
        })
    }
}

async function authSystemUserMiddelware(req, res, next){
    const token = req.cookies.token || req.header.authorization?.split(" ")[ 1 ]
    
    if(!token){
        return res.status(401).json({
            message: "unauthorised access , token is missing"
        })
    }

    try {
        const decoded = jwt.verify(token , process.env.SECRET_KEY)

        const user = await userModel.findById(decoded.userID).select("+systemUser")
        if(!user.systemUser){
            return res.status(403).json({
                message: "Forbidden access , not a system user"
            })
        }

        req.user = user 
        return next()
    }
    catch(error){
        return res.status(401).json({
            message:"Unathorized access , token is invalid"
        })
    }    
}


module.exports = {
    authMiddleware,
    authSystemUserMiddelware
}