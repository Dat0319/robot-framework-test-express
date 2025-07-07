const Joi = require("joi");

const loginUserSchema = Joi.object().keys({
  password: Joi.string().required(),
  email: Joi.string().email().required(),
});

const searchUserSchema = Joi.object().keys({
  name: Joi.string(),
  email: Joi.string().email(),
});

module.exports = { loginUserSchema, searchUserSchema };
