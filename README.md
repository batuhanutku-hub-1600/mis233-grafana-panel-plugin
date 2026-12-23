# Batuhan Panel Plugin (MIS 233)

Custom Grafana OSS panel plugin developed for **MIS 233** by **Batuhan Utku Nalbant** (`2022502012`).

- **Plugin ID:** `gfpluginsallowloadingunsignedplugins-batuhanpanelplugin-panel`
- **Repository:** `https://github.com/batuhanutku-hub-1600/mis233-grafana-panel-plugin`
- **Dashboard Export:** `dashboard.json` (`batuhan_panel`)

## Environment
- **OS:** macOS (Apple Silicon)
- **Container Runtime:** Docker (`mis233-grafana` -> `grafana/grafana-oss:latest`)
- **Node.js / npm:** `v24.21.0` / `v11.19.0`

## Setup & Run (Docker)
docker run -d --name mis233-grafana \
  -p 3000:3000 \
  -v ~/grafana-plugins:/var/lib/grafana/plugins \
  -e "GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=gfpluginsallowloadingunsignedplugins-batuhanpanelplugin-panel" \
  grafana/grafana-oss:latest

## Build & Verify
npm install
npm run build
npx tsc --noEmit

## Project Structure
- `src/components/SimplePanel.tsx`: Panel rendering component (`Developed by Batuhan Utku Nalbant`)
- `src/plugin.json`: Plugin metadata and ID configuration
- `dashboard.json`: Exported Grafana dashboard (`batuhan_panel`)
- `provisioning/`: Local Grafana provisioning files
- `tests/panel.spec.ts`: Panel test specification

## Screenshot
![Grafana Panel](screenshots/grafana-panel.png)
