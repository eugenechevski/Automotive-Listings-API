const { ZodError } = require('zod');

// Generic validator to keep route handlers lean
const validate = (schema, property = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[property]);
    req[property] = parsed;
    return next();
  } catch (err) {
    if (err instanceof ZodError) {
      const errors = err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      }));
      return res.status(400).json({ message: 'Validation error', errors });
    }
    return next(err);
  }
};

module.exports = { validate };
