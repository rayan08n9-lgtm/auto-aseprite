const { sendWebhookAlert } = require('../utils/webhook');

module.exports = {
  name: 'error',
  once: false,
  execute(error) {
    console.error('Client error:', error);
    sendWebhookAlert(`Client error: ${error.stack || error}`);
  }
};
