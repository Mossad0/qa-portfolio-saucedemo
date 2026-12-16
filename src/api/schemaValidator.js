const Ajv = require('ajv');

const ajv = new Ajv({ allErrors: true, strict: false });

/**
 * Throws with a readable list of the fields that did not match, so a failure
 * says "booking.totalprice should be number" instead of a vague assertion error.
 */
function expectSchema(schema, data, label = 'response') {
  const validate = ajv.compile(schema);
  if (!validate(data)) {
    const details = validate.errors
      .map((error) => `${error.instancePath || '/'} ${error.message}`)
      .join('; ');
    throw new Error(`${label} does not match the schema: ${details}`);
  }
}

module.exports = { expectSchema };
