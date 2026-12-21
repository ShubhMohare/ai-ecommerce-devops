
import json
import sys
import re
from urllib.request import Request, urlopen
from pathlib import Path
from datetime import datetime, timezone


RULES = [
    (
        ["no space left", "disk full"],
        "Storage Failure",
        "CRITICAL",
        "Insufficient disk space",
        "Check disk usage and safely remove unused files."
    ),
    (
        ["exec format error"],
        "Container Startup Failure",
        "HIGH",
        "Incompatible or damaged executable or image",
        "Verify CPU architecture and container image integrity."
    ),
    (
        ["oomkilled", "out of memory"],
        "Memory Failure",
        "CRITICAL",
        "Insufficient available memory",
        "Check memory usage and container resource limits."
    ),
    (
        ["database connection", "database timeout"],
        "Database Failure",
        "HIGH",
        "Possible database connectivity issue",
        "Verify database status, credentials and network."
    ),
    (
        ["crashloopbackoff", "startup failed"],
        "Application Failure",
        "HIGH",
        "Container or application startup failure",
        "Inspect container logs and Kubernetes events."
    ),
    (
        ["connection refused", "timeout"],
        "Network Failure",
        "HIGH",
        "Service unavailable or network issue",
        "Check service status, ports and connectivity."
    ),
    (
        ["high memory"],
        "Resource Warning",
        "MEDIUM",
        "High memory utilization",
        "Monitor RAM usage and optimize workloads."
    )
]


def analyze_log(line):
    message = line.strip()
    lower = message.lower()

    if not message:
        return None

    match = re.search(r'HTTP/\d(?:\.\d)?"?\s+(\d{3})', message)

    if match:
        status = int(match.group(1))

        if status in (401, 403) or status >= 500:
            return {
                "log": message,
                "category": "HTTP Incident",
                "severity": "HIGH" if status >= 500 else "LOW",
                "possible_root_cause": "Server error" if status >= 500 else "Authentication or authorization issue",
                "recommended_action": "Inspect API logs and request details."
            }

    if lower.startswith("info"):
        return None

    for keywords, category, severity, cause, action in RULES:
        if any(keyword in lower for keyword in keywords):
            return {
                "log": message,
                "category": category,
                "severity": severity,
                "possible_root_cause": cause,
                "recommended_action": action
            }

    if "error" in lower or "warning" in lower:
        return {
            "log": message,
            "category": "Unknown Incident",
            "severity": "MEDIUM",
            "possible_root_cause": "Requires investigation",
            "recommended_action": "Review application logs."
        }

    return None



def fetch_elasticsearch_logs():
    url = "http://localhost:9200/ecommerce-logs-*/_search"

    query = {
        "size": 1000,
        "query": {"match_all": {}},
        "sort": [{"@timestamp": "desc"}]
    }

    request = Request(
        url,
        data=json.dumps(query).encode(),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    with urlopen(request, timeout=30) as response:
        data = json.load(response)

    if data.get("_shards", {}).get("failed", 0):
        raise RuntimeError("Elasticsearch shard failure")

    logs = []

    for hit in data["hits"]["hits"]:
        source = hit["_source"]
        message = source.get("message")

        if not isinstance(message, str):
            message = (
                source.get("log_level", "") + " " +
                source.get("log_message", "")
            )

        logs.append(message)

    return logs


def main():
    if len(sys.argv) != 2:
        print("Usage: python3 incident_analyzer.py <log_file>")
        print("   or: python3 incident_analyzer.py --elasticsearch")
        sys.exit(1)

    source = sys.argv[1]

    try:
        if source == "--elasticsearch":
            logs = fetch_elasticsearch_logs()
        else:
            logs = Path(source).read_text(
                encoding="utf-8"
            ).splitlines()

        incidents = []

        for line in logs:
            result = analyze_log(line)
            if result:
                incidents.append(result)

        report = {
            "application": "AI E-Commerce",
            "source": source,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "total_logs_analyzed": len(logs),
            "total_incidents": len(incidents),
            "incidents": incidents
        }

        with open("incident_report.json", "w") as file:
            json.dump(report, file, indent=4)

        print(json.dumps(report, indent=4))
        print("Incident analysis completed successfully.")

    except Exception as error:
        print(f"Error: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
