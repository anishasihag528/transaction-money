const mongoose = require("mongoose")

const tokenBlacklistSchema = new mongoose.Schema({
    token:{
        type:String,
        required:[true,"token is required for creating a blacklist"],
        unique:[true,"token already exists"]
    }
},{
    timestemps:true
})

tokenBlacklistSchema.index({cretedAt:1},{expireAfterSeconds:60*60*24*3})

const tokenBlacklistModel = mongoose.model("tokenBlacklist",tokenBlacklistSchema)
module.exports = tokenBlacklistModel