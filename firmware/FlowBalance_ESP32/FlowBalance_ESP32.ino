/*
  FLOWBALANCE - ESP32 DEVKIT V1 FIRMWARE (Direct Wi-Fi HTTP Sync + Red/Green LEDs + OLED)
  No separate MQTT / Mosquitto broker required — connects directly to FlowBalance API (port 4000)!

  Board     : DOIT ESP32 DEVKIT V1 (ESP32-WROOM-32)
  Libraries :
    1. ArduinoJson       (v7+, Benoit Blanchon)
    2. Adafruit SSD1306  (Adafruit)
    3. Adafruit GFX      (Adafruit)
    (WiFi.h and HTTPClient.h are built into the ESP32 Arduino core)

  Hardware Wiring:
    - Inlet YF-S201 Signal  : GPIO 27 (yellow wire)
    - Outlet YF-S201 Signal : GPIO 26 (yellow wire)
    - Red LED (+)           : GPIO 25 (via 220 ohm resistor -> Issue / Alert ON)
    - Green LED (+)         : GPIO 33 (via 220 ohm resistor -> No Issue / Safe ON)
    - Active Buzzer (+)     : GPIO 18 (optional audible alert)
    - 0.96" OLED (SSD1306)  : SDA -> GPIO 21, SCL -> GPIO 22, VCC -> 3.3V, GND -> GND
*/

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <time.h>

// ---------------- WIFI & SERVER CONFIGURATION ----------------
// 1. Enter your 2.4 GHz Wi-Fi name and password (ESP32 does NOT support 5 GHz Wi-Fi)
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// 2. Enter your PC's Wi-Fi IPv4 address from `ipconfig` (e.g., "http://192.168.1.50:4000/api/esp32/sync")
const char* SERVER_SYNC_URL = "http://192.168.1.50:4000/api/esp32/sync";
const char* DEVICE_API_KEY  = "flowbalance-esp32-key-01";
const char* DEVICE_ID       = "FLOWBALANCE_01";

// NTP Servers (optional; backend automatically timestamps frames if NTP is unreachable)
const char* NTP_SERVER_1  = "pool.ntp.org";
const char* NTP_SERVER_2  = "time.nist.gov";

// ---------------- PIN CONFIGURATION ----------------
#define INLET_SENSOR_PIN  27
#define OUTLET_SENSOR_PIN 26
#define RED_LED_PIN       25
#define GREEN_LED_PIN     33
#define BUZZER_PIN        18

// 0.96" I2C OLED Display (128x64)
#define OLED_SDA          21
#define OLED_SCL          22
#define SCREEN_WIDTH      128
#define SCREEN_HEIGHT     64
#define OLED_ADDR         0x3C

// ---------------- SENSOR CALIBRATION ----------------
const float INLET_CALIBRATION  = 7.5f;
const float OUTLET_CALIBRATION = 7.5f;

// ---------------- DETECTION THRESHOLDS ----------------
const float LEAK_THRESHOLD          = 1.5f;  // L/min imbalance warning
const float BURST_THRESHOLD         = 6.0f;  // L/min critical burst threshold
const float TOTAL_LEAK_LIMIT_LITRES = 2.0f;  // Cumulative leaked water alert limit (L)

const unsigned long LEAK_DELAY  = 5000;      // 5s persistence for minor leak
const unsigned long BURST_DELAY = 2000;      // 2s persistence for burst
const float MIN_INLET_FLOW      = 1.0f;      // Ignore jitter below 1 L/min

// ---------------- STATE VARIABLES ----------------
volatile uint32_t inletPulses  = 0;
volatile uint32_t outletPulses = 0;
portMUX_TYPE sensorMux = portMUX_INITIALIZER_UNLOCKED;

float inletFlow          = 0.0f;
float outletFlow         = 0.0f;
float inletFreqHz        = 0.0f;
float outletFreqHz       = 0.0f;
float flowDifference     = 0.0f;
float estimatedWaterLoss = 0.0f;

bool issueActive         = false;
bool appAlertLatched     = false;
bool serverSyncedOk      = false;
bool oledReady           = false;

String alertBannerTitle  = "NO ISSUE DETECTED";
String alertMessage      = "Pipes balanced. Flow normal.";
String systemStatus      = "NORMAL"; // NORMAL | POSSIBLE_LEAK | SUSPECTED_BURST
String valveReason       = "Indicator-only mode (Red/Green LED + OLED)";

unsigned long previousRead = 0;
uint64_t seqCounter        = 0;
unsigned long mismatchStart = 0;
unsigned long burstStart    = 0;

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

// ---------------- INTERRUPTS ----------------
void IRAM_ATTR inletISR() {
  portENTER_CRITICAL_ISR(&sensorMux);
  inletPulses++;
  portEXIT_CRITICAL_ISR(&sensorMux);
}

void IRAM_ATTR outletISR() {
  portENTER_CRITICAL_ISR(&sensorMux);
  outletPulses++;
  portEXIT_CRITICAL_ISR(&sensorMux);
}

// ---------------- HELPERS ----------------
bool hasValidNtpTime() {
  return time(nullptr) > 1700000000L;
}

String getIsoTimestamp() {
  struct tm timeinfo;
  if (hasValidNtpTime() && getLocalTime(&timeinfo, 10)) {
    char buf[30];
    strftime(buf, sizeof(buf), "%Y-%m-%dT%H:%M:%SZ", &timeinfo);
    return String(buf);
  }
  return "2026-01-01T00:00:00Z";
}

uint64_t nextSequenceNumber() {
  time_t nowSec = time(nullptr);
  if (nowSec > 1700000000L && (uint64_t)nowSec > seqCounter) {
    seqCounter = (uint64_t)nowSec;
  } else {
    seqCounter++;
  }
  return seqCounter;
}

// ---------------- LED & BUZZER INDICATORS ----------------
void updateIndicators(bool hasIssue) {
  issueActive = hasIssue;
  if (hasIssue) {
    digitalWrite(RED_LED_PIN, HIGH);
    digitalWrite(GREEN_LED_PIN, LOW);
    digitalWrite(BUZZER_PIN, HIGH);
  } else {
    digitalWrite(RED_LED_PIN, LOW);
    digitalWrite(GREEN_LED_PIN, HIGH);
    digitalWrite(BUZZER_PIN, LOW);
  }
}

// ---------------- OLED DISPLAY ----------------
void updateOledDisplay() {
  if (!oledReady) return;

  display.clearDisplay();
  display.setTextWrap(true);

  if (issueActive) {
    display.fillRect(0, 0, SCREEN_WIDTH, 14, SSD1306_WHITE);
    display.setTextColor(SSD1306_BLACK);
    display.setTextSize(1);
    display.setCursor(3, 3);
    display.print(alertBannerTitle.substring(0, 20));

    display.setTextColor(SSD1306_WHITE);
    display.setCursor(0, 18);
    display.println(alertMessage.substring(0, 62));

    display.drawFastHLine(0, 52, SCREEN_WIDTH, SSD1306_WHITE);
    display.setCursor(0, 55);
    display.printf("In:%.1f Out:%.1f L:%.1fL", inletFlow, outletFlow, estimatedWaterLoss);
  } else {
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(0, 0);
    display.print("FLOWBALANCE ");
    display.println(serverSyncedOk ? "[SYNC]" : "[LOCAL]");

    display.drawFastHLine(0, 10, SCREEN_WIDTH, SSD1306_WHITE);

    display.setCursor(0, 14);
    display.println("STATUS: SAFE (OK)");

    display.setCursor(0, 26);
    display.printf("Inlet : %5.2f L/min\n", inletFlow);
    display.setCursor(0, 36);
    display.printf("Outlet: %5.2f L/min\n", outletFlow);
    display.setCursor(0, 46);
    display.printf("Diff  : %5.2f L/min\n", flowDifference);
    display.setCursor(0, 56);
    display.printf("Leaked: %5.2f / %.1fL", estimatedWaterLoss, TOTAL_LEAK_LIMIT_LITRES);
  }

  display.display();
}

// ---------------- WIFI CONNECTION ----------------
void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 10000) {
    delay(250);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("Wi-Fi connected! ESP32 IP: ");
    Serial.println(WiFi.localIP());
    configTime(0, 0, NTP_SERVER_1, NTP_SERVER_2);
    unsigned long ntpWait = millis();
    while (!hasValidNtpTime() && millis() - ntpWait < 3000) {
      delay(100);
    }
  } else {
    Serial.println("Wi-Fi connection timed out (local LED/OLED monitoring active).");
  }
}

// ---------------- FLOW & LEAK DETECTION ----------------
void calculateFlow(unsigned long elapsedMs) {
  uint32_t inletCount;
  uint32_t outletCount;

  portENTER_CRITICAL(&sensorMux);
  inletCount  = inletPulses;
  outletCount = outletPulses;
  inletPulses  = 0;
  outletPulses = 0;
  portEXIT_CRITICAL(&sensorMux);

  float elapsedSec = (float)elapsedMs / 1000.0f;
  inletFreqHz  = (float)inletCount / elapsedSec;
  outletFreqHz = (float)outletCount / elapsedSec;

  inletFlow  = inletFreqHz / INLET_CALIBRATION;
  outletFlow = outletFreqHz / OUTLET_CALIBRATION;

  flowDifference = inletFlow - outletFlow;
  if (flowDifference < 0.0f) flowDifference = 0.0f;

  estimatedWaterLoss += flowDifference * ((float)elapsedMs / 60000.0f);
}

void detectLeak() {
  unsigned long now = millis();

  bool meaningfulFlow = inletFlow >= MIN_INLET_FLOW;
  bool largeMismatch  = meaningfulFlow && flowDifference >= BURST_THRESHOLD;
  bool smallMismatch  = meaningfulFlow && flowDifference >= LEAK_THRESHOLD;
  bool volumeExceeded = estimatedWaterLoss >= TOTAL_LEAK_LIMIT_LITRES;

  if (largeMismatch) {
    if (burstStart == 0) burstStart = now;
    if (now - burstStart >= BURST_DELAY) {
      systemStatus     = "SUSPECTED_BURST";
      alertBannerTitle = "!! BURST ALERT !!";
      alertMessage     = "CRITICAL PIPE BURST! Loss: " + String(flowDifference, 1) + " L/m. Inspect pipes now!";
      updateIndicators(true);
    }
    mismatchStart = now;
  } else {
    burstStart = 0;
    if (smallMismatch) {
      if (mismatchStart == 0) mismatchStart = now;
      if (now - mismatchStart >= LEAK_DELAY) {
        systemStatus     = "POSSIBLE_LEAK";
        alertBannerTitle = "! WATER LEAK ALERT !";
        alertMessage     = "Leak detected: " + String(flowDifference, 1) + " L/m lost. Check taps/joints.";
        updateIndicators(true);
      }
    } else if (volumeExceeded) {
      systemStatus     = "POSSIBLE_LEAK";
      alertBannerTitle = "! LEAK LIMIT ALERT !";
      alertMessage     = "Total leaked " + String(estimatedWaterLoss, 2) + "L exceeded " + String(TOTAL_LEAK_LIMIT_LITRES, 1) + "L limit!";
      updateIndicators(true);
    } else {
      mismatchStart = 0;
      systemStatus  = "NORMAL";
      if (!appAlertLatched) {
        alertBannerTitle = "NO ISSUE DETECTED";
        alertMessage     = "Pipes balanced. Flow normal.";
        updateIndicators(false);
      }
    }
  }
}

// ---------------- DIRECT HTTP WIFI SYNC ----------------
void syncWithAppServer() {
  if (WiFi.status() != WL_CONNECTED) {
    serverSyncedOk = false;
    return;
  }

  WiFiClient client;
  HTTPClient http;
  http.setTimeout(2500);

  if (!http.begin(client, SERVER_SYNC_URL)) {
    serverSyncedOk = false;
    Serial.println("[HTTP] Unable to start HTTP client.");
    return;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-device-key", DEVICE_API_KEY);

  JsonDocument doc;
  doc["device_id"]            = DEVICE_ID;
  doc["seq"]                  = (unsigned long)nextSequenceNumber();
  doc["timestamp"]            = getIsoTimestamp();
  doc["use_server_time"]      = !hasValidNtpTime();
  doc["inlet_flow"]           = roundf(inletFlow * 100.0f) / 100.0f;
  doc["outlet_flow"]          = roundf(outletFlow * 100.0f) / 100.0f;
  doc["inlet_freq_hz"]        = roundf(inletFreqHz * 100.0f) / 100.0f;
  doc["outlet_freq_hz"]       = roundf(outletFreqHz * 100.0f) / 100.0f;
  doc["sensor_inlet_status"]  = "OK";
  doc["sensor_outlet_status"] = "OK";
  doc["valve_command"]        = appAlertLatched ? "CLOSE_COMMAND_ISSUED" : "OPEN";
  doc["valve_reason"]         = valveReason;
  doc["system_status"]        = systemStatus;
  doc["simulated"]            = false;

  String body;
  serializeJson(doc, body);

  int httpCode = http.POST(body);
  if (httpCode >= 200 && httpCode < 300) {
    serverSyncedOk = true;
    String respStr = http.getString();

    JsonDocument respDoc;
    if (!deserializeJson(respDoc, respStr)) {
      String appMode = respDoc["mode"] | "";
      if (appMode == "DEMO") {
        Serial.println("[APP] Synced OK! Switch web app from DEMO -> LIVE to view sensor values.");
      }

      JsonObject pending = respDoc["pending_command"];
      if (!pending.isNull()) {
        String cmd = pending["command"] | "";
        String reason = pending["reason"] | "App alert triggered";
        cmd.toUpperCase();
        if (cmd == "CLOSE_COMMAND_ISSUED" || cmd == "CLOSE") {
          appAlertLatched  = true;
          alertBannerTitle = "! APP LEAK ALERT !";
          alertMessage     = reason;
          valveReason      = reason;
          updateIndicators(true);
          updateOledDisplay();
        } else if (cmd == "OPEN") {
          appAlertLatched    = false;
          mismatchStart      = 0;
          burstStart         = 0;
          estimatedWaterLoss = 0.0f;
          alertBannerTitle   = "NO ISSUE DETECTED";
          alertMessage       = "Reset by app. Monitoring flow.";
          valveReason        = reason;
          updateIndicators(false);
          updateOledDisplay();
        }
      }
    }
  } else {
    serverSyncedOk = false;
    Serial.printf("[HTTP] Sync failed (code=%d). Check PC IP, port 4000 & Windows Firewall.\n", httpCode);
    if (httpCode > 0) {
      Serial.println(http.getString());
    }
  }

  http.end();
}

void printReadings() {
  Serial.println("\n========== FLOWBALANCE ==========");
  Serial.printf("Inlet Flow     : %.2f L/min (%.1f Hz)\n", inletFlow, inletFreqHz);
  Serial.printf("Outlet Flow    : %.2f L/min (%.1f Hz)\n", outletFlow, outletFreqHz);
  Serial.printf("Flow Difference: %.2f L/min\n", flowDifference);
  Serial.printf("Est. Water Loss: %.3f L\n", estimatedWaterLoss);
  Serial.printf("System Status  : %s\n", systemStatus.c_str());
  Serial.printf("LED State      : %s\n", issueActive ? "RED (ISSUE)" : "GREEN (SAFE)");
  Serial.printf("App Server Sync: %s\n", serverSyncedOk ? "CONNECTED" : "DISCONNECTED");
  Serial.println("=================================");
}

// ---------------- SETUP ----------------
void setup() {
  Serial.begin(115200);
  delay(200);

  pinMode(INLET_SENSOR_PIN, INPUT_PULLUP);
  pinMode(OUTLET_SENSOR_PIN, INPUT_PULLUP);
  pinMode(RED_LED_PIN, OUTPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  updateIndicators(false);

  Wire.begin(OLED_SDA, OLED_SCL);
  if (display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    oledReady = true;
    display.clearDisplay();
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(0, 16);
    display.println("FLOWBALANCE STARTING");
    display.setCursor(0, 32);
    display.println("Connecting Wi-Fi...");
    display.display();
  } else {
    Serial.println("[OLED] SSD1306 not detected at 0x3C (continuing without OLED).");
  }

  attachInterrupt(digitalPinToInterrupt(INLET_SENSOR_PIN), inletISR, FALLING);
  attachInterrupt(digitalPinToInterrupt(OUTLET_SENSOR_PIN), outletISR, FALLING);

  connectWiFi();

  previousRead = millis();
  updateOledDisplay();
  Serial.println("\nFLOWBALANCE ESP32 DEVKIT V1 (DIRECT WIFI HTTP SYNC) READY");
}

// ---------------- MAIN LOOP ----------------
void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long lastWifiCheck = 0;
    if (millis() - lastWifiCheck >= 15000) {
      lastWifiCheck = millis();
      WiFi.reconnect();
    }
  }

  unsigned long now = millis();
  if (now - previousRead >= 1000) {
    unsigned long elapsed = now - previousRead;
    previousRead = now;

    calculateFlow(elapsed);
    detectLeak();
    syncWithAppServer();
    updateOledDisplay();
    printReadings();
  }

  delay(5);
}
