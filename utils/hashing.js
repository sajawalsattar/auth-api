const {createHmac}= require('crypto')

const { hash, compare } = require("bcryptjs")


exports.doHash= (value,setValue)=>{
 const result= hash(value,setValue)
 return result
};

exports.doHashValidation=(value,hashedValue)=>{
    const result= compare(value,hashedValue);
    return result
}

exports.hmacProcess= (value,key)=>{
    const result= createHmac('sha256',key).update(value).digest('hex');
    return result;
}