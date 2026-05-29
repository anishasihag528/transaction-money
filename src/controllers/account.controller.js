const AccountModel = require("../model/account.model.js");
const authmiddleware = require("../middleware/auth.middleware.js");
const accountModel = require("../model/account.model.js");


async function CreateAccountController(req, res){

    const user = req.user
    const account = await AccountModel.create({
        user :user.id
    })

    res.status(201).json({
            message: "Account created successfully",
            account
    })    
}

async function getUserAccountController(req, res){
    const accounts = await accountModel.find({user: req.user._id});

    res.status(200).json({
        accounts
    })
}

async function getAccountBalanceController(req, res){
    const {accountId} = req.params

    const account = await accountModel.findOne({
        _id : accountId,
        user: req.user.id
    })
    

    if(!account){
        return res.status(404).json({
            message: "Account not found"
        })
    }
    
    const balance = await account.getBalance();

    res.status(200).json({
        accountId : account._id,
        balance : balance   
    })
}

module.exports = {
    CreateAccountController,
    getUserAccountController,
    getAccountBalanceController
}