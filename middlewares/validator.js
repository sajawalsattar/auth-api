const Joi = require('joi');
const joi= require('joi')

exports.signupSchema=joi.object({
    email:joi.string().min(6).max(60).required().email({
        tlds:{allow:['com','net']}
    }),
password: joi.string()
.required()
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
  
  .messages({
    'string.pattern.base':
      'Password must be at least 8 characters long and include uppercase, lowercase, number, and special character'
  })
});
exports.signinSchema=joi.object({
    email:joi.string()
    .min(6)
    .max(60)
    .required().
    email({
        tlds:{allow:['com','net']}
    }),
password: joi.string()
.required()
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
  
  .messages({
    'string.pattern.base':
      'Password must be at least 8 characters long and include uppercase, lowercase, number, and special character'
  })
});
exports.acceptCodeSchema=joi.object({
    email:joi.string()
    .min(6)
    .max(60)
    .required().
    email({
        tlds:{allow:['com','net']},
    }),
    providedCode:Joi.number().required()
  })

  exports.changePasswordSchema =joi.object({
    newPassword: joi.string()
  .required()
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$')),
    oldPassword: joi.string()
  .required()
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
  
  })

  exports.acceptFPCodeSchema= joi.object({
     email:joi.string()
    .min(6)
    .max(60)
    .required().
    email({
        tlds:{allow:['com','net']},
    }),
    providedCode:Joi.number().required(),
      newPassword: joi.string()
  .required()
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$'))
  })
  exports.createPostsSchema= joi.object({
     title:joi.string()
    .min(6)
    .max(60)
    .required(),
     description:joi.string()
    .min(6)
    .max(600)
    .required(),

    userId: joi.string().required()
   
  })