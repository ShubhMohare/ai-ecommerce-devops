
# Troubleshooting Guide

## Issue 1: Jenkins Docker Permission Denied

Possible cause:
Jenkins user lacks access to the Docker daemon.

Investigation:
Check Docker socket permissions and Jenkins user groups.

Resolution:
Configure authorized Docker access and restart Jenkins.

Docker group membership provides elevated privileges
and should be restricted to trusted users.

## Issue 2: Backend Health Check Failure

Observed error:
Connection refused or connection reset during deployment.

Possible cause:
Backend application requires additional startup time.

Resolution:
Implemented health check retries and startup verification.

## Issue 3: Kubernetes API Connection Refused

Observed error:
Connection to Kubernetes API server refused.

Possible cause:
Minikube stopped following WSL instability.

Investigation:

```bash
minikube status
kubectl get nodes
```

Resolution:
Recover WSL and restart the existing Minikube cluster
when sufficient resources are available.

## Issue 4: Grafana CrashLoopBackOff

Observed error:

exec /run.sh: exec format error

Investigation:
- Verified CPU architecture as x86_64.
- Verified Grafana image architecture as amd64.
- Downloaded and replaced the Grafana image.
- Checked Kubernetes pod logs and events.

Status:
Grafana continued to fail after image replacement.
Exact root cause remains unconfirmed.

## Issue 5: WSL Startup Failure

Observed error:

Wsl/Service/CreateInstance/E_FAIL

Recovery:
Shut down WSL, restart Windows when necessary,
and verify the Ubuntu distribution.

Do not unregister Ubuntu because it deletes distribution data.

## Issue 6: Insufficient Disk Space

Observed condition:
Windows C drive reached 100 percent utilization,
with approximately 697 MB of free storage.

Actions:
- Stopped Minikube.
- Cleaned unnecessary package cache.
- Avoided additional container image downloads.
- Backed up project configurations to GitHub.

Status:
Additional storage cleanup is required.

## Issue 7: ELK Runtime Limitations

ELK requires additional memory and disk resources.

The configuration was prepared without starting the stack
because the local machine had insufficient resources.

## Conclusion

Troubleshooting demonstrated practical investigation
using Linux commands, Docker, Kubernetes logs,
resource monitoring and incident classification.

Unresolved issues require further runtime validation.
