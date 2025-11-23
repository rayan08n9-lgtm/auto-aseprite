const config = require('../../config');

// Utility to send error notifications to a Discord webhook
const MAX_CONTENT_LENGTH = 2000;

async function sendWebhookAlert(message) {
  const url = config.webhook?.errorUrl;
  if (!url) {
    console.warn('Webhook URL is not set in config.js; skipping webhook alert.');
    return;
  }

  const content = String(message || '').slice(0, MAX_CONTENT_LENGTH);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });

    if (!response.ok) {
      console.error('Failed to send webhook alert:', response.status, response.statusText);
    }
  } catch (err) {
    console.error('Error sending webhook alert:', err);
  }
}

module.exports = {
  sendWebhookAlert
};
