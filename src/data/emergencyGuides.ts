import { EmergencyGuide } from '../types/flowbalance';

export const EMERGENCY_GUIDES: EmergencyGuide[] = [
  {
    id: 'possible-leak',
    code: 'A',
    title: 'Possible Water Leak',
    severity: 'WARNING',
    relatedStatuses: ['POSSIBLE_LEAK'],
    whatHappened:
      'More water is entering the monitored pipe than leaving it for a sustained period. A small-to-moderate amount of water is unaccounted for between the inlet and outlet sensors.',
    whatSystemKnows:
      'The inlet YF-S201 sensor is measuring a higher flow rate (L/min) than the outlet sensor, and the difference has persisted beyond the warning timer.',
    whatSystemCannotConfirm:
      'Because FlowBalance uses two flow sensors without a pressure sensor or multiple branch sensors, it cannot pinpoint the exact pipe joint or room where water is escaping, nor distinguish a slow pipe drip from an unmonitored tap between the two sensors.',
    immediateActions: [
      'Walk along the visible monitored pipeline and inspect pipe joints, couplings, and under-sink or utility connections for dampness or dripping.',
      'Check whether any unmonitored outlet or appliance valve between the two sensors is partially open.',
      'Watch the Live Monitoring chart for 2–3 minutes to see whether the imbalance decreases or grows worse.',
      'If water is visible or the imbalance continues, close the manual isolation valve or request valve closure from the Valve Control page.',
    ],
    whoToContact:
      'Building Maintenance Contact first; contact the Preferred Plumber if a pipe joint or concealed leak is suspected.',
    whenProfessionalRequired:
      'Whenever dampness appears on walls/floors, the imbalance persists for more than 10–15 minutes with all taps closed, or you cannot find the source visually.',
  },
  {
    id: 'suspected-burst',
    code: 'B',
    title: 'Suspected Major Burst',
    severity: 'CRITICAL',
    relatedStatuses: ['SUSPECTED_BURST'],
    whatHappened:
      'A large, persistent drop in flow occurred between the inlet and outlet sensors. The ESP32 controller issued an automatic close command to the 12V solenoid valve to limit potential flooding.',
    whatSystemKnows:
      'Inlet flow dramatically exceeded outlet flow, triggering the ESP32 local safety threshold and energizing/de-energizing the relay for valve closure.',
    whatSystemCannotConfirm:
      'The system does NOT have a valve position feedback switch or pressure sensor. It can confirm that a close command was issued, NOT that the solenoid physically sealed 100% or exactly where the burst occurred.',
    immediateActions: [
      'Check the Valve Control screen to confirm a close command was issued, and visually verify that water flow has stopped at downstream taps.',
      'STAY AWAY from any wet areas near electrical outlets, power strips, appliances, or the 12V/ESP32 enclosure.',
      'If water is still flowing or pooling, shut off the building main mechanical gate valve manually if safe to reach.',
      'Do NOT reopen the solenoid valve from the dashboard until the pipeline has been physically inspected and repaired.',
      'Contact Building Maintenance and your Preferred Plumber immediately using the click-to-call buttons.',
    ],
    whoToContact:
      'Preferred Plumber and Building Maintenance Contact immediately. Contact the Emergency Electrician if water is near electrical panels or wiring.',
    whenProfessionalRequired:
      'Immediately in every suspected burst event before water service is restored.',
  },
  {
    id: 'sensor-disconnected',
    code: 'C',
    title: 'Flow Sensor Disconnected',
    severity: 'WARNING',
    relatedStatuses: ['SENSOR_FAULT'],
    whatHappened:
      'One of the Hall-effect water flow sensors (Inlet or Outlet YF-S201) stopped sending valid pulse signals or reported zero flow while the paired sensor detected active water movement.',
    whatSystemKnows:
      'Which sensor channel (Inlet or Outlet) is missing pulses or reporting a disconnected/fault status, meaning leak-detection confidence is reduced.',
    whatSystemCannotConfirm:
      'With only one healthy sensor, FlowBalance cannot verify whether water is leaking between the inlet and outlet, nor confirm whether the valve is leaking.',
    immediateActions: [
      'Check the Sensor Health card to see whether the Inlet or Outlet sensor is flagged.',
      'Inspect the sensor cable connector (5V, GND, and signal wire) only if the area around the electronics enclosure is completely dry.',
      'Look for jammed impeller debris if water is running but the sensor stays at 0.0 L/min.',
      'Manually check visible piping periodically until sensor telemetry returns to OK.',
    ],
    whoToContact:
      'Building Maintenance Contact or technician familiar with the FlowBalance ESP32 wiring.',
    whenProfessionalRequired:
      'If wiring appears intact but readings remain at zero or erratic, the YF-S201 sensor may need cleaning or replacement by a technician.',
  },
  {
    id: 'both-sensors-inconsistent',
    code: 'D',
    title: 'Both Flow Sensors Reporting Inconsistent Readings',
    severity: 'WARNING',
    relatedStatuses: ['SENSOR_FAULT'],
    whatHappened:
      'Both inlet and outlet flow sensors are producing erratic, spiking, or physically implausible readings (for example, outlet flow vastly exceeding inlet flow repeatedly).',
    whatSystemKnows:
      'The difference between inlet and outlet telemetry violates normal hydraulic behaviour, indicating electrical noise, trapped air bubbles, or calibration drift.',
    whatSystemCannotConfirm:
      'The system cannot reliably confirm normal flow or detect a leak until sensor signals stabilize.',
    immediateActions: [
      'Do not rely on automated imbalance numbers while Sensor Fault is active.',
      'Run a downstream tap briefly to purge air pockets if plumbing maintenance was recently performed.',
      'Keep the ESP32 power supply stable and check for loose ground connections (only if dry).',
      'Check the configurable YF-S201 calibration factors in Settings if sensors were recently swapped.',
    ],
    whoToContact:
      'Building Maintenance Contact for physical inspection; qualified electrician if power/grounding interference is suspected.',
    whenProfessionalRequired:
      'If inconsistent readings continue after purging air from the line or if electrical interference near the pump/relay is suspected.',
  },
  {
    id: 'wifi-mqtt-disconnected',
    code: 'E',
    title: 'Wi-Fi or MQTT Disconnection',
    severity: 'INFO',
    relatedStatuses: ['COMM_FAILURE'],
    whatHappened:
      'The web dashboard has not received fresh telemetry from the ESP32 over Wi-Fi/MQTT within the expected timeout window.',
    whatSystemKnows:
      'The last valid telemetry timestamp before the connection dropped. Displayed flow values are marked STALE.',
    whatSystemCannotConfirm:
      'Current real-time flow rates or whether a new leak/burst occurred after the communication drop.',
    immediateActions: [
      'Remember: FlowBalance local ESP32 burst protection runs directly on the microcontroller and does NOT require Wi-Fi or this website to close the valve.',
      'Check whether the building Wi-Fi router and MQTT broker are powered on and reachable.',
      'Check the local status LEDs or optional OLED screen on the ESP32 enclosure if safely accessible.',
      'Avoid assuming displayed stale readings reflect live flow until connectivity is restored.',
    ],
    whoToContact:
      'Building Manager or IT/Facility support for router/network issues; Building Maintenance if the ESP32 unit appears unpowered.',
    whenProfessionalRequired:
      'If the local Wi-Fi network is working normally but the ESP32 stays offline after a safe power check.',
  },
  {
    id: 'valve-close-failure',
    code: 'F',
    title: 'Valve Close Command Failure',
    severity: 'CRITICAL',
    relatedStatuses: ['SUSPECTED_BURST'],
    whatHappened:
      'A valve closure command failed to transmit, was rejected by the relay driver, or flow continued strongly after a close command was issued.',
    whatSystemKnows:
      'The dashboard either failed to publish the command to MQTT or downstream flow readings did not drop after a closure command.',
    whatSystemCannotConfirm:
      'Because there is no valve position feedback sensor, the software cannot confirm whether the solenoid is mechanically stuck, unpowered, or jammed by debris.',
    immediateActions: [
      'Immediately locate and close the manual mechanical shut-off valve upstream of the protected pipeline.',
      'Keep away from any standing water near the 12V solenoid power adapter or relay module.',
      'Alert occupants not to open downstream taps while isolating the line.',
      'Contact Building Maintenance and your Preferred Plumber right away.',
    ],
    whoToContact:
      'Building Maintenance Contact and Preferred Plumber immediately; Emergency Electrician if relay/power supply fault is suspected.',
    whenProfessionalRequired:
      'Immediately — a malfunctioning shut-off valve leaves the pipeline unprotected until serviced or replaced.',
  },
  {
    id: 'valve-reopening-request',
    code: 'G',
    title: 'Valve Reopening Request',
    severity: 'WARNING',
    relatedStatuses: [],
    whatHappened:
      'An operator or homeowner wants to reopen the 12V normally-closed solenoid valve after a manual or automatic isolation event.',
    whatSystemKnows:
      'The timestamp and reason for the prior closure command, and whether any alerts remain unacknowledged.',
    whatSystemCannotConfirm:
      'The software cannot verify that a broken pipe was physically repaired or that all downstream outlets are closed.',
    immediateActions: [
      'Confirm that a qualified person physically inspected the entire monitored section and repaired any leak or burst.',
      'Ensure all downstream taps and appliances are closed before restoring water flow.',
      'Reopen the valve slowly/deliberately using the Valve Control safety confirmation checklist.',
      'Watch Live Monitoring for at least 3–5 minutes immediately after reopening to verify inlet and outlet flows match.',
    ],
    whoToContact:
      'Building Maintenance Contact or Preferred Plumber should sign off before restoring flow after a suspected burst.',
    whenProfessionalRequired:
      'Mandatory before reopening whenever the closure was triggered by a Suspected Major Burst.',
  },
  {
    id: 'power-interruption',
    code: 'H',
    title: 'System Power Interruption',
    severity: 'WARNING',
    relatedStatuses: ['COMM_FAILURE'],
    whatHappened:
      'The ESP32 controller or 12V solenoid valve power supply lost AC/DC power.',
    whatSystemKnows:
      'Telemetry ceased abruptly and the last known state was recorded prior to power loss.',
    whatSystemCannotConfirm:
      'Whether water is currently flowing manually or whether a leak occurred during the outage.',
    immediateActions: [
      'Note the fail-safe behavior: the FlowBalance prototype uses a 12V NORMALLY-CLOSED solenoid valve — when 12V power is lost, the valve defaults to the closed position (blocking flow unless bypassed).',
      'Do NOT touch wet power adapters, extension cords, or electrical breaker panels.',
      'Check if a building breaker tripped due to moisture before restoring power.',
      'Once power returns, verify both flow sensors and valve command status return to normal.',
    ],
    whoToContact:
      'Building Manager and Emergency Electrician if a circuit breaker tripped repeatedly or water contacted electrical gear.',
    whenProfessionalRequired:
      'Immediately if power loss coincided with water leakage or tripped GFCI/RCD breakers.',
  },
];
