
import json
import sys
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


def main():
    if len(sys.argv) != 2:
        print("Usage: python3 incident_analyzer.py <log_file>")
        sys.exit(1)

    log_file = Path(sys.argv[1])

    if not log_file.is_file():
        print("Error: Log file not found.")
        sys.exit(1)

    incidents = []

    with log_file.open(encoding="utf-8") as file:
        for line in file:
            result = analyze_log(line)
            if result:
                incidents.append(result)

    report = {
        "application": "AI E-Commerce",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_incidents": len(incidents),
        "incidents": incidents
    }

    with open("incident_report.json", "w") as file:
        json.dump(report, file, indent=4)

    print(json.dumps(report, indent=4))
    print("\nIncident analysis completed successfully.")


if __name__ == "__main__":
    main()
