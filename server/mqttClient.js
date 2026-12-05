import mqtt from 'mqtt';
import { config } from './config.js';

/**
 * Structured 5-topic MQTT Bridge for FlowBalance ESP32 nodes:
 *  - flowbalance/{device_id}/telemetry
 *  - flowbalance/{device_id}/status
 *  - flowbalance/{device_id}/alerts
 *  - flowbalance/{device_id}/commands
 *  - flowbalance/{device_id}/command_ack
 */
export class MqttBridge {
  constructor({ onTelemetry, onStatus, onAlert, onCommandAck, onConnectionChange }) {
    this.client = null;
    this.enabled = config.mqtt.enabled;
    this.brokerUrl = config.mqtt.brokerUrl;
    this.deviceId = config.mqtt.deviceId;
    this.connected = false;
    this.lastError = null;
    this.onTelemetry = onTelemetry;
    this.onStatus = onStatus;
    this.onAlert = onAlert;
    this.onCommandAck = onCommandAck;
    this.onConnectionChange = onConnectionChange;
  }

  getTopics(deviceId = this.deviceId) {
    return {
      telemetry: `flowbalance/${deviceId}/telemetry`,
      status: `flowbalance/${deviceId}/status`,
      alerts: `flowbalance/${deviceId}/alerts`,
      commands: `flowbalance/${deviceId}/commands`,
      commandAck: `flowbalance/${deviceId}/command_ack`,
    };
  }

  connect() {
    if (!this.enabled) {
      this.connected = false;
      this.onConnectionChange?.({
        enabled: false,
        connected: false,
        brokerUrl: 'mock://local-simulator',
        error: null,
      });
      return;
    }

    const options = {
      reconnectPeriod: 5000,
      connectTimeout: 8000,
      rejectUnauthorized: config.mqtt.rejectUnauthorized,
    };
    if (config.mqtt.username) {
      options.username = config.mqtt.username;
    }
    if (config.mqtt.password) {
      options.password = config.mqtt.password;
    }

    this.client = mqtt.connect(this.brokerUrl, options);

    this.client.on('connect', () => {
      this.connected = true;
      this.lastError = null;
      this.client.subscribe([
        'flowbalance/+/telemetry',
        'flowbalance/+/status',
        'flowbalance/+/alerts',
        'flowbalance/+/command_ack',
      ]);
      this.onConnectionChange?.({
        enabled: true,
        connected: true,
        brokerUrl: this.brokerUrl,
        error: null,
      });
    });

    this.client.on('message', (topic, message) => {
      const parts = topic.split('/');
      if (parts.length !== 3 || parts[0] !== 'flowbalance') return;
      const [, topicDeviceId, channel] = parts;

      try {
        const parsed = JSON.parse(message.toString());
        if (!parsed.device_id) {
          parsed.device_id = topicDeviceId;
        }
        if (channel === 'telemetry') {
          this.onTelemetry?.(parsed);
        } else if (channel === 'status') {
          this.onStatus?.(parsed);
        } else if (channel === 'alerts') {
          this.onAlert?.(parsed);
        } else if (channel === 'command_ack') {
          this.onCommandAck?.(parsed);
        }
      } catch (err) {
        console.warn('[MQTT] Malformed JSON message on', topic, err.message);
      }
    });

    this.client.on('error', (err) => {
      this.lastError = err.message;
      this.connected = false;
      this.onConnectionChange?.({
        enabled: true,
        connected: false,
        brokerUrl: this.brokerUrl,
        error: err.message,
      });
    });

    this.client.on('close', () => {
      this.connected = false;
      this.onConnectionChange?.({
        enabled: true,
        connected: false,
        brokerUrl: this.brokerUrl,
        error: this.lastError,
      });
    });
  }

  publishValveCommand({ commandId, deviceId, command, reason, issuedBy }) {
    if (!this.enabled || !this.connected || !this.client) {
      return {
        sent: false,
        reason: 'MQTT broker not connected (command not transmitted to hardware)',
      };
    }
    const topics = this.getTopics(deviceId || this.deviceId);
    const payload = JSON.stringify({
      command_id: commandId,
      device_id: deviceId || this.deviceId,
      command,
      reason,
      issued_by: issuedBy || 'web_dashboard',
      timestamp: new Date().toISOString(),
    });
    this.client.publish(topics.commands, payload, { qos: 1 });
    return { sent: true, topic: topics.commands };
  }

  getState() {
    // Never expose broker usernames or passwords in API responses
    return {
      enabled: this.enabled,
      connected: this.connected,
      brokerUrl: this.enabled ? this.brokerUrl : 'mock://local-simulator',
      topics: this.getTopics(),
      error: this.lastError,
    };
  }
}
