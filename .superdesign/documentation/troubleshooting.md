# Troubleshooting Common Issues

This document contains solutions to common problems encountered during development.

## Issue: Port is already in use (`EADDRINUSE`)

When a development server fails to start and shows an `EADDRINUSE` error, it means another process is already using the specified port.

### Solution

To resolve this, you need to find the process that is blocking the port and terminate it.

**1. Find the Process ID (PID):**

Use the `netstat` command to find the process listening on the specific port. Replace `<port_number>` with the port number that is blocked (e.g., 3004).

```bash
netstat -tulpn | grep <port_number>
```

The output will show you the Process ID (PID) of the application using the port.

**2. Terminate the Process:**

Use the `kill` command with the `-9` flag to forcefully terminate the process using its PID.

```bash
kill -9 <PID>
```

For example, if the PID returned from the previous command was `50030`, you would run:

```bash
kill -9 50030
```

After these steps, the port will be free, and you should be able to start your development server without any issues.
