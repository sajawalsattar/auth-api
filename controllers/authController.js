const jwt= require('jsonwebtoken')
const { signupSchema, signinSchema, acceptCodeSchema, changePasswordSchema, acceptFPCodeSchema } = require("../middlewares/validator");
const User = require("../models/userModel");
const { doHash,doHashValidation ,hmacProcess} = require("../utils/hashing");
const transport = require('../middlewares/sendMail');

exports.signup= async (req,res)=>{
    const {email,password}=req.body;
    try{
       const {error,value}=signupSchema.validate({email,password})
       if(error){
        return res.status(401).json({success:false, message: error.details[0].message})
       }
       const existingUser= await User.findOne({email})
         if(existingUser){
            return res.status(401).json({success:false,message:'User already exit'})
         }
        

         const hashedPassword= await doHash(password,12);

         const newUser=new User({
            email,
            password:hashedPassword
         })
         const result= await newUser.save()
         result.password= undefined
         res.status(201).json({success:true,message:'your account created succesfully',result})
    } catch(error){
        console.log(error)
    }
};


exports.signin= async (req,res)=>{
   const {email,password}=req.body;
   try{
     const {error,value}= signinSchema.validate({email,password})
     if(error){
        return res.status(401).json({success:false, message: error.details[0].message})
     }

     const existingUser = await User.findOne({email}).select('+password')
     if(!existingUser){
      return res.status(401).json({success:false,message:'User does not exit'})
     }

     const result= await doHashValidation(password,existingUser.password)
     if(!result){
      return res.status(401).json({success:false,message:'Invalid Credentials'})
     }
     const token= jwt.sign({
      userId: existingUser._id,
      email: existingUser.email,
      verified:existingUser.verified,

     },process.env.TOKEN_SECRET,{
      expiresIn:'8h'
     }
   )

    res.cookie('Authorization','bearer' +token, {expires:new Date(Date.now()+8 * 3600000),httpOnly:process.env.NODE_ENV === 'production',secure:process.env.NODE_ENV === 'production'}).json({
      success:true,
      token,
      message:'logged in successfully'
    })

   }catch(error){
      console.log(error);
      
   }
};

exports.signout= async (req,res)=>{
   res.clearCookie('Authorization').status(200).json({
      success:true,message:'Logged Out Successfully'
   })
}

exports.sendVarifyCode= async (req,res)=>{
   const {email}=req.body;
   try{
    const existingUser= await User.findOne({email})
    if(!existingUser){
      return res.status(404).json({success:false,message:'User does not exit'})
     }
     if(existingUser.verified){
      return res.status(400).json({success:false,message:'User Already Verified'})
     }
    
   //   const codevalue= Math.floor(Math.random()*1000000).toString();
     const codevalue = Math.floor(100000 + Math.random() * 900000).toString().trim();
      
     let info= await transport.sendMail({
      from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
      to:existingUser.email,
      subject: 'Verification code',
      html: '<h1>'+codevalue +'</h1>'
     })
      if(info.accepted[0]===existingUser.email){
         const hashedCodeValue= hmacProcess(codevalue,process.env.HMAC_VERIFICATION_CODE_SECRET)
         existingUser.verificationCode= hashedCodeValue;
         existingUser.verificationCodeValidation=Date.now()
         await existingUser.save();
         return res.status(200).json({success:true,message:'Code Sent!'})
      }

               return res.status(200).json({success:true,message:'Code Sent Failed!'})

   }catch(error){
      console.log(error);
      
   }
}

exports.verifyVerificationCode = async (req, res) => {
  const { email, providedCode } = req.body;

  try {
    const { error } = acceptCodeSchema.validate({ email, providedCode });
    if (error) {
      return res.status(401).json({ success: false, message: error.details[0].message });
    }

    const existingUser = await User.findOne({ email })
      .select("+verificationCode +verificationCodeValidation");

    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User does not exist' });
    }

    if (existingUser.verified) {
      return res.status(400).json({ success: false, message: 'You are already verified' });
    }

    if (!existingUser.verificationCode || !existingUser.verificationCodeValidation) {
      return res.status(400).json({ success: false, message: 'Verification code not found' });
    }

    if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000) {
      return res.status(400).json({ success: false, message: 'Code has expired' });
    }

    const hashedCodeValue = hmacProcess(
      providedCode.toString(),
      process.env.HMAC_VERIFICATION_CODE_SECRET
    );

    if (hashedCodeValue !== existingUser.verificationCode) {
      return res.status(400).json({ success: false, message: 'Invalid verification code' });
    }

    existingUser.verified = true;
    existingUser.verificationCode = undefined;
    existingUser.verificationCodeValidation = undefined;

    await existingUser.save();

    return res.status(200).json({
      success: true,
      message: 'Your account has been verified successfully'
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};



exports.changePassword= async (req,res)=>{
   const {userId,verified}=req.user;
   const {oldPassword,newPassword}=req.body;
   try {
      const { error } = changePasswordSchema.validate({ oldPassword, newPassword });
    if (error) {
      return res.status(401).json({ success: false, message: error.details[0].message })
   }
  if(!verified){
    return res.status(401).json({ success: false, message: 'You Are Not Verified User!' })
  }
  const existingUser = await User.findOne({_id:userId}).select('+password')
  if(!existingUser){
    return res.status(401).json({ success: false, message: 'User Does Not Exists!' })
  }
  const result = await doHashValidation(oldPassword,existingUser.password);
  if(!result){
    return res.status(401).json({ success: false, message: 'Password Is Invalid!' })
  }
const hashedPassword= await doHash(newPassword,12);
existingUser.password = hashedPassword;
await existingUser.save();
return res.status(200).json({ success: true, message: 'Password Is Updated!' })
} catch (error) {
      console.log(error);
      
   }

}




exports.sendForgetPasswordCode= async (req,res)=>{
   const {email}=req.body;
   try{
    const existingUser= await User.findOne({email})
    if(!existingUser){
      return res.status(404).json({success:false,message:'User does not exit'})
     }
     
   //   const codevalue= Math.floor(Math.random()*1000000).toString();
     const codevalue = Math.floor(100000 + Math.random() * 900000).toString().trim();
      
     let info= await transport.sendMail({
      from: process.env.NODE_CODE_SENDING_EMAIL_ADDRESS,
      to:existingUser.email,
      subject: 'Forget Password code',
      html: '<h1>'+codevalue +'</h1>'
     })
      if(info.accepted[0]===existingUser.email){
         const hashedCodeValue= hmacProcess(codevalue,process.env.HMAC_VERIFICATION_CODE_SECRET)
         existingUser.forgetPasswordCode= hashedCodeValue;
         existingUser.forgetPasswordCodeValidation=Date.now()
         await existingUser.save();
         return res.status(200).json({success:true,message:'Code Sent!'})
      }

               return res.status(200).json({success:true,message:'Code Sent Failed!'})

   }catch(error){
      console.log(error);
      
   }
}

exports.verifyForgetPasswordCode = async (req, res) => {
  const { email, providedCode, newPassword } = req.body;

  try {
    const { error } = acceptFPCodeSchema.validate({ email, providedCode,newPassword });
    if (error) {
      return res.status(401).json({ success: false, message: error.details[0].message });
    }

    const existingUser = await User.findOne({ email })
      .select("+forgetPasswordCode +forgetPasswordCodeValidation");

    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'User does not exist' });
    }



    if (!existingUser.forgetPasswordCode || !existingUser.forgetPasswordCodeValidation) {
      return res.status(400).json({ success: false, message: 'Verification code not found' });
    }

    if (Date.now() - existingUser.forgetPasswordCodeValidation > 5 * 60 * 1000) {
      return res.status(400).json({ success: false, message: 'Code has expired' });
    }

    const hashedCodeValue = hmacProcess(
      providedCode.toString(),
      process.env.HMAC_VERIFICATION_CODE_SECRET
    );

    if (hashedCodeValue !== existingUser.forgetPasswordCode) {
      const hashedPassword= await doHash(newpassword,12);
      // return res.status(400).json({ success: false, message: 'Invalid verification code' });
    

    existingUser.password=hashedPassword;
    existingUser.forgetPasswordCode = undefined;
    existingUser.forgetPasswordCodeValidation = undefined;

    await existingUser.save();
    }
    return res.status(200).json({
      success: true,
      message: 'Password Updated'
    
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

