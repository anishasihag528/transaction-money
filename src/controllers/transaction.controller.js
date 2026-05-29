const transactionModel = require("../model/transaction.model.js")
const ledgerModel = require("../model/ledger.model.js")
const accountModel = require("../model/account.model.js")
const emailservice = require("../services/email.service.js")
const mongoose = require("mongoose")
/**
 * - Create a new transaction
 * - the 10--step transfer flow
    * 1.  validate request
    * 2.  validate idempotency key 
    * 3. check account status
    * 4. Drive sender balance from ledger(
        * Check how much money sender has
          Ledger = history of all transactions
          System calculates actual balance from records)  
    *5. create a transaction PENDING
    *6. create a DEBIT ledger entry
    *7. create a CREDIT ledger entry
    *8. mark transaction completed
    *9. commit mongoDB session
    *10. send email notification  
 */


async function createTransaction(req, res){

    // validate request
    const {fromAccount, toAccount, amount, idempotencyKey} = req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "fromAccount, toAccount, amount and idempotencyKey are required  "
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id : fromAccount
    })
    const toUserAccount = await accountModel.findOne({
        _id : toAccount
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message:"invalid formAccount or ToAccount"
        })
    }

    // validate idompotency key
    
    const isTransactionAlreadyExixts = await transactionModel.findOne({
        idempotencyKey : idempotencyKey
    })
     if(isTransactionAlreadyExixts){
            if(isTransactionAlreadyExixts.status ==="COMPLETED"){
                return res.status(200).json({
                    message : "transaction is already processed",
                    transaction: isTransactionAlreadyExixts
                })
            }
            if(isTransactionAlreadyExixts.status ==="PENDING"){
                return res.status(200).json({
                 message : "transaction is still processing",
                })
            }
            if(isTransactionAlreadyExixts.status ==="FAILED"){
                return res.status(500).json({
                 message : "transaction processing failed, please try again",
                })
            }
            if(isTransactionAlreadyExixts.status ==="REVERSED"){
                return res.status(200).json({
                 message : "transaction was reversed , please retry",
                })
            }
        }

    // Check account status
    if(fromUserAccount.Status !=="ACTIVE" || toUserAccount.Status !== "ACTIVE"){
        return res.status(400).json({
            message:"Both Accounts must be active to perfrom transaction"
        })
    }

    //drive sender balance from ledger
    const balance = await fromUserAccount.getBalance()

    if(balance < amount){
        return res.status(400).json({
            message:`Insufficient balance. current balance is ${balance}. requested amount is ${amount}`
        })
    }

    //create a transaction (PENDING)
    try{
    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = (await transactionModel.create([{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
    }],{session}))[0]


console.log("transaction created:", transaction)  // 👈 verify _id exists
console.log("transaction._id:", transaction._id)

    const debitLedgerEntry = await ledgerModel.create([{
        account : fromAccount,
        amount: amount,
        transaction : transaction._id,
        type:"DEBIT",
    }],{session})

   /* await(()=>{
        return new Promise((resolve)=> setTimeout( resolve,100*1000))
    })()*/

    const creditLedgerEntry = await ledgerModel.create([{
        account : toAccount,
        amount: amount,
        transaction : transaction._id,
        type:"CREDIT"
    }],{session})

    await transactionModel.findByIdAndUpdate(
        transaction._id,
        {status: "COMPLETED"},
        {session}
    )

    await session.commitTransaction()
    session.endSession()
 
    // send email notification
    await emailservice.sendTransactionEmail(req.user.email, req.user.name , amount , toAccount._id)
    return res.status(201).json({
        message : "transaction completed successfully",
        transaction : transaction
    })

} catch(error){
     console.log(error)
        return res.status(400).json({
            message:"transaction is pending dur to some issue, please retry after some time"
        })
    }



}


 async function createInitialFundsTransaction(req, res){
        const {toAccount, amount, idempotencyKey} = req.body

        if(!toAccount || !amount || !idempotencyKey){
            return res.status(400).json({
                message :"toAccount , amount and idempotencyKey are required"
            })
        }

        const toUserAccount = await accountModel.findOne({
            _id: toAccount,
        })

        if(!toUserAccount){
            return res.status(400).json({
                message:"Invalid toAccount"
            })
        }

        const fromUserAccount = await accountModel.findOne({
            user: req.user._id
        })

        if(!fromUserAccount){
            return res.status(400).json({
                message: "System user account not found"
            })
        }

        const session = await mongoose.startSession()
        session.startTransaction()

        const transaction = new transactionModel({
            fromAccount: fromUserAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            status:"PENDING"
        })

        const debitLedgerEntry = await ledgerModel.create([{
        account : fromUserAccount._id,
        amount: amount,
        transaction : transaction._id,
        type:"DEBIT",
    }],{session})

    const creditLedgerEntry = await ledgerModel.create([{
        account : toAccount,
        amount: amount,
        transaction : transaction._id,
        type:"CREDIT"
    }],{session})

    transaction.status = "COMPLETED"
    await transaction.save({session})

     await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message:"Initial funds transaction completed successfully",
        transaction: transaction
    })

    }

module.exports= {
    createTransaction,
    createInitialFundsTransaction
}    