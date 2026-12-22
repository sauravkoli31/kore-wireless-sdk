const NodeEnvironment = require('jest-environment-node');

// Jest 27 does not expose Node's built-in fetch classes to tests.
module.exports = class FetchEnvironment extends NodeEnvironment {
  async setup() {
    await super.setup();
    this.global.Response = Response;
    this.global.Headers = Headers;
  }
};
