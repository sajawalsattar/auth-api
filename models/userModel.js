// const { string, required, number } = require('joi')
const mongoose =require('mongoose')

const userSchema= mongoose.Schema({
    email:{
       type: String,
       require:[true,'Email is required'],
       trim:true,
       unique:[true, 'Email must be unique'],
       minLength:[5,'Email must have 5 Characters'],
       lowercase:true,

    },
    password:{
        type:String,
        required:[true,'Password is must required'],
        trim:true,
        select: false
    },
    verified:{
        type:Boolean,
        default:false
    },
    verificationCode:{
        type:String,
        select:false
    },
    verificationCodeValidation:{
        type:Number,
        select:false
    },
    forgetPasswordCode:{
        type:String,
        select:false
    },
    forgetPasswordCodeValidation:{
        type:Number,
        select:false
    }

},{
    timestamps:true
})

module.exports=mongoose.model('User',userSchema)