
import json
from pathlib import Path

metrics = [
    ("Running Pods",
     'sum(kube_pod_status_phase{namespace="ecommerce",phase="Running"})',
     "stat"),

    ("Available Deployments",
     'sum(kube_deployment_status_replicas_available{namespace="ecommerce"})',
     "stat"),

    ("Container Restarts",
     'sum(kube_pod_container_status_restarts_total{namespace="ecommerce"})',
     "stat"),

    ("Ready Nodes",
     'sum(kube_node_status_condition{condition="Ready",status="true"})',
     "stat"),

    ("CPU Usage",
     'sum by (pod)(rate(container_cpu_usage_seconds_total{namespace="ecommerce",container!="",container!="POD"}[5m]))',
     "timeseries"),

    ("Memory Usage MB",
     'sum by (pod)(container_memory_working_set_bytes{namespace="ecommerce",container!="",container!="POD"}) / 1024 / 1024',
     "timeseries")
]

panels = []

for i, (title, query, panel_type) in enumerate(metrics):
    panels.append({
        "id": i + 1,
        "title": title,
        "type": panel_type,
        "datasource": {
            "type": "prometheus",
            "uid": "${DS_PROMETHEUS}"
        },
        "gridPos": {
            "x": (i % 2) * 12,
            "y": (i // 2) * 8,
            "w": 12,
            "h": 8
        },
        "targets": [{
            "expr": query,
            "refId": "A"
        }]
    })

dashboard = {
    "__inputs": [{
        "name": "DS_PROMETHEUS",
        "label": "Prometheus",
        "type": "datasource",
        "pluginId": "prometheus",
        "pluginName": "Prometheus"
    }],
    "title": "AI E-Commerce Monitoring",
    "uid": "ecommerce-monitoring",
    "schemaVersion": 39,
    "refresh": "30s",
    "panels": panels,
    "time": {
        "from": "now-1h",
        "to": "now"
    }
}

output = Path(__file__).parent / "dashboard.json"
output.write_text(json.dumps(dashboard, indent=2))

print("Grafana dashboard created:", output)
