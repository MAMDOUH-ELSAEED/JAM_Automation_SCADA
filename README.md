# JAM Automation SCADA

Node-RED dashboard for simulated temperature, pressure, weight, motor status and alarms. The demo flow is enabled and the PLC flow is disabled.

## Preview in an isolated Node-RED instance

1. Install the palette packages `@flowfuse/node-red-dashboard` and `node-red-contrib-modbus`. The original project did not record their versions or declare dependencies in package.json.
2. Import flows.json into an empty workspace. Keep the PLC flow disabled. Deploy the demo.
3. Open `/dashboard/main` on your Node-RED instance. Monitoring and Alarms show simulated values. Control notifications do not confirm equipment actions.

## Scope

This snapshot excludes credentials, backups and original Git history. The controller host is replaced by `plc.invalid`. Keep local configuration outside version control. This copy has not been tested on hardware.

Before live use, review per-user authorization, stale telemetry, command acknowledgement and the separation of simulated and live data with the controls engineer.
