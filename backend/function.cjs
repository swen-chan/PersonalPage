const cloudbase = require("@cloudbase/node-sdk");
const app = cloudbase.init({ env: process.env.SITE_ENV_ID });
const gateway = import("./cloud.mjs").then(({ makeGateway }) =>
  makeGateway(app.database(), process.env.SITE_ADMIN_HASH));
exports.main = async event => (await gateway)(event);
