const Joi = require('joi');
const ApiResponse = require('../utils/apiResponse');

/**
 * Returns an Express middleware that validates `req[source]` against
 * the given Joi schema. Used by routes as:
 *   router.post('/', validateRequest(schemas.createServer), controller.create)
 */
function validateRequest(schema, source = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message);
      return ApiResponse.error(res, 'Validation failed', 400, details);
    }

    req[source] = value;
    return next();
  };
}

const schemas = {
  createServer: Joi.object({
    name: Joi.string().min(2).max(80).required(),
    instanceId: Joi.string().min(2).max(80).required(),
    region: Joi.string().default('us-south'),
    instanceType: Joi.string().default('bx2-4x16'),
    provider: Joi.string().default('ibm-cloud'),
    tags: Joi.array().items(Joi.string()).default([]),
    hourlyCost: Joi.number().min(0).default(0),
  }),

  updateThreshold: Joi.object({
    cpu: Joi.number().min(1).max(100),
    memory: Joi.number().min(1).max(100),
    storage: Joi.number().min(1).max(100),
    network: Joi.number().min(1).max(100),
    emailRecipients: Joi.array().items(Joi.string().email()),
    notificationsEnabled: Joi.boolean(),
  }).min(1),
};

module.exports = { validateRequest, schemas };
