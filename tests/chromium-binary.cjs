'use strict';
// Support both CommonJS export shapes used by @sparticuz/chromium releases.
const chromium = require('@sparticuz/chromium');
module.exports = chromium.default || chromium;
