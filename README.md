# Batuhan Panel Plugin (MIS 233)

Grafana OSS panel plugin developed by **Batuhan Utku Nalbant**.

## Setup & Run (Docker)
docker run -d --name mis233-grafana \
  -p 3000:3000 \
  -v ~/grafana-plugins:/var/lib/grafana/plugins \
  -e "GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=gfpluginsallowloadingunsignedplugins-batuhanpanelplugin-panel" \
  grafana/grafana-oss:latest

## Build
npm install
npm run build

## Dashboard Export
Sample dashboard JSON is included at `dashboard.json` (`batuhan_panel`).
