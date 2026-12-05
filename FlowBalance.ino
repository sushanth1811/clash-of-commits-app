
/*
  FLOWBALANCE - ESP32 WATER LEAK DETECTION
  Board: ESP32-WROOM-32 DevKit

  Inlet sensor  : GPIO 27
  Outlet sensor : GPIO 26
  Relay         : GPIO 25
  Buzzer        : GPIO 18

  Detection is based on flow imbalance.
  No pressure sensor is used.
*/

#include <Arduino.h>

// ---------------- PIN CONFIGURATION ----------------

#define INLET_SENSOR_PIN  27
#define OUTLET_SENSOR_PIN 26
#define RELAY_PIN         25
#define BUZZER_PIN        18

// ---------------- SAFETY CONFIGURATION ----------------

// Keep false until relay and valve wiring are verified.
const bool ENABLE_RELAY_OUTPUT = false;

// Most relay modules are active LOW.
// Verify your own module.
const bool RELAY_ACTIVE_LOW = true;

// True for a normally-closed valve that opens when
// electrical power is applied to its coil.
const bool VALVE_IS_NORMALLY_CLOSED = true;

// ---------------- SENSOR CALIBRATION ----------------

// Typical YF-S201 starting calibration.
// Calibrate both sensors independently for accuracy.
const float INLET_CALIBRATION = 7.5;
const float OUTLET_CALIBRATION = 7.5;

// ---------------- DETECTION SETTINGS ----------------

const float LEAK_THRESHOLD = 1.0;   // L/min difference
const float BURST_THRESHOLD = 4.0;  // L/min difference

const unsigned long LEAK_DELAY = 5000;
const unsigned long BURST_DELAY = 2000;

const float MIN_INLET_FLOW = 1.0;

// ---------------- VARIABLES ----------------

volatile uint32_t inletPulses = 0;
volatile uint32_t outletPulses = 0;

portMUX_TYPE sensorMux = portMUX_INITIALIZER_UNLOCKED;

float inletFlow = 0;
float outletFlow = 0;
float flowDifference = 0;
float estimatedWaterLoss = 0;

bool valveCloseCommand = false;

unsigned long previousRead = 0;
unsigned long mismatchStart = 0;
unsigned long burstStart = 0;

unsigned long lastPrint = 0;

String systemStatus = "STARTING";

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

// ---------------- RELAY CONTROL ----------------

void setValveCommand(bool closeValve) {

  valveCloseCommand = closeValve;

  if (!ENABLE_RELAY_OUTPUT) {
    Serial.println("DEMO/SAFE MODE: Relay output disabled.");
    return;
  }

  // NC valve: energize to open, de-energize to close.
  // NO valve: energize to close, de-energize to open.
  bool energizeRelay =
      VALVE_IS_NORMALLY_CLOSED ? !closeValve : closeValve;

  int relayLevel;

  if (RELAY_ACTIVE_LOW) {
    relayLevel = energizeRelay ? LOW : HIGH;
  } else {
    relayLevel = energizeRelay ? HIGH : LOW;
  }

  digitalWrite(RELAY_PIN, relayLevel);

  Serial.println(closeValve
      ? "VALVE CLOSE COMMAND ISSUED"
      : "VALVE OPEN COMMAND ISSUED");

  Serial.println(
      "Physical valve position is NOT verified."
  );
}

// ---------------- BUZZER ----------------

void alarmOn() {
  digitalWrite(BUZZER_PIN, HIGH);
}

void alarmOff() {
  digitalWrite(BUZZER_PIN, LOW);
}

// ---------------- FLOW CALCULATION ----------------

void calculateFlow(unsigned long elapsed) {

  uint32_t inletCount;
  uint32_t outletCount;

  portENTER_CRITICAL(&sensorMux);

  inletCount = inletPulses;
  outletCount = outletPulses;

  inletPulses = 0;
  outletPulses = 0;

  portEXIT_CRITICAL(&sensorMux);

  // Frequency in Hz divided by calibration factor.
  inletFlow =
      ((float)inletCount * 1000.0) /
      (INLET_CALIBRATION * elapsed);

  outletFlow =
      ((float)outletCount * 1000.0) /
      (OUTLET_CALIBRATION * elapsed);

  flowDifference = inletFlow - outletFlow;

  if (flowDifference < 0) {
    flowDifference = 0;
  }

  // Integrate estimated unaccounted flow over time.
  estimatedWaterLoss +=
      flowDifference * (elapsed / 60000.0);
}

// ---------------- DETECTION LOGIC ----------------

void detectLeak() {

  unsigned long now = millis();

  bool meaningfulFlow = inletFlow >= MIN_INLET_FLOW;
  bool largeMismatch =
      meaningfulFlow && flowDifference >= BURST_THRESHOLD;

  bool smallMismatch =
      meaningfulFlow && flowDifference >= LEAK_THRESHOLD;

  // SUSPECTED BURST
  if (largeMismatch) {

    if (burstStart == 0) {
      burstStart = now;
    }

    if (now - burstStart >= BURST_DELAY) {

      systemStatus = "SUSPECTED BURST";

      setValveCommand(true);
      alarmOn();

      Serial.println("!!! CRITICAL: SUSPECTED BURST !!!");
    }

    mismatchStart = now;
    return;
  }

  burstStart = 0;

  // POSSIBLE LEAK
  if (smallMismatch) {

    if (mismatchStart == 0) {
      mismatchStart = now;
    }

    if (now - mismatchStart >= LEAK_DELAY) {

      systemStatus = "POSSIBLE LEAK";

      alarmOn();

      Serial.println("WARNING: POSSIBLE WATER LEAK");
    }

    return;
  }

  // NORMAL
  mismatchStart = 0;

  if (systemStatus != "STARTING") {

    systemStatus = "NORMAL";

    alarmOff();

    // Do not automatically reopen after a critical event.
    // Manual reset and inspection are required.
    if (!valveCloseCommand) {
      // No valve action required.
    }
  }
}

// ---------------- SERIAL MONITOR ----------------

void printReadings() {

  Serial.println("\n========== FLOWBALANCE ==========");

  Serial.print("Inlet Flow: ");
  Serial.print(inletFlow, 2);
  Serial.println(" L/min");

  Serial.print("Outlet Flow: ");
  Serial.print(outletFlow, 2);
  Serial.println(" L/min");

  Serial.print("Flow Difference: ");
  Serial.print(flowDifference, 2);
  Serial.println(" L/min");

  Serial.print("Estimated Water Loss: ");
  Serial.print(estimatedWaterLoss, 3);
  Serial.println(" Litres");

  Serial.print("System Status: ");
  Serial.println(systemStatus);

  Serial.print("Valve Command: ");
  Serial.println(valveCloseCommand ? "CLOSE" : "OPEN");

  Serial.println("=================================");
}

// ---------------- SETUP ----------------

void setup() {

  Serial.begin(115200);

  pinMode(INLET_SENSOR_PIN, INPUT);
  pinMode(OUTLET_SENSOR_PIN, INPUT);

  pinMode(RELAY_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  // Safe initial output: relay de-energized.
  digitalWrite(RELAY_PIN,
      RELAY_ACTIVE_LOW ? HIGH : LOW);

  alarmOff();

  attachInterrupt(
      digitalPinToInterrupt(INLET_SENSOR_PIN),
      inletISR,
      FALLING
  );

  attachInterrupt(
      digitalPinToInterrupt(OUTLET_SENSOR_PIN),
      outletISR,
      FALLING
  );

  previousRead = millis();

  Serial.println("\nFLOWBALANCE INITIALIZED");
  Serial.println("ESP32-WROOM-32");
  Serial.println("Dual YF-S201 monitoring");
  Serial.println("Pressure sensor: NOT INSTALLED");
  Serial.println("Relay output disabled by default");

  systemStatus = "NORMAL";
}

// ---------------- MAIN LOOP ----------------

void loop() {

  unsigned long now = millis();

  if (now - previousRead >= 1000) {

    unsigned long elapsed = now - previousRead;
    previousRead = now;

    calculateFlow(elapsed);

    detectLeak();

    printReadings();
  }

  delay(5);
}
