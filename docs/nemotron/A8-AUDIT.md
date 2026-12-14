# A8: npm audit --omit=dev

Fecha: 2026-12-14T11:28:02.337Z

## app

**Exit code**: 1

**Metadata**:
```json
{
  "vulnerabilities": {
    "info": 0,
    "low": 0,
    "moderate": 18,
    "high": 8,
    "critical": 1,
    "total": 27
  },
  "dependencies": {
    "prod": 714,
    "dev": 414,
    "optional": 40,
    "peer": 8,
    "peerOptional": 0,
    "total": 1146
  }
}
```

**Salida cruda (primeras 100 líneas)**:
```
{
  "auditReportVersion": 2,
  "vulnerabilities": {
    "@expo/cli": {
      "name": "@expo/cli",
      "severity": "high",
      "isDirect": false,
      "via": [
        "zod"
      ],
      "effects": [],
      "range": "54.1.0-canary-20250930-9dc59d3 - 57.0.32 || 58.0.0-canary-20260806-8c2d007 - 58.1.17",
      "nodes": [
        "node_modules/expo/node_modules/@expo/cli"
      ],
      "fixAvailable": true
    },
    "@expo/config-plugins": {
      "name": "@expo/config-plugins",
      "severity": "moderate",
      "isDirect": false,
      "via": [
        "xcode"
      ],
      "effects": [],
      "range": "<=54.0.5 || 54.1.0-canary-20250930-9dc59d3 - 55.0.11 || 56.0.0-canary-20260212-4f61309 - 56.0.16 || 57.0.0-canary-20260526-13e89ca - 57.0.10 || 58.0.0-canary-20260806-8c2d007 - 58.0.9",
      "nodes": [
        "node_modules/@expo/config-plugins"
      ],
      "fixAvailable": true
    },
    "@expo/fingerprint": {
      "name": "@expo/fingerprint",
      "severity": "moderate",
      "isDirect": false,
      "via": [
        "minimatch"
      ],
      "effects": [
        "expo"
      ],
      "range": ">=0.11.12-canary-20250303-4dba60e",
      "nodes": [
        "node_modules/@expo/fingerprint"
      ],
      "fixAvailable": {
        "name": "expo",
        "version": "52.0.49",
        "isSemVerMajor": true
      }
    },
    "@jest/transform": {
      "name": "@jest/transform",
      "severity": "moderate",
      "isDirect": false,
      "via": [
        "babel-plugin-istanbul"
      ],
      "effects": [
        "babel-jest"
      ],
      "range": ">=25.1.0",
      "nodes": [
        "node_modules/@jest/transform"
      ],
      "fixAvailable": {
        "name": "react-native",
        "version": "0.89.0",
        "isSemVerMajor": true
      }
    },
    "@react-native/jest-preset": {
      "name": "@react-native/jest-preset",
      "severity": "moderate",
      "isDirect": true,
      "via": [
        "babel-jest"
      ],
      "effects": [
        "react-native"
      ],
      "range": "*",
      "nodes": [
        "node_modules/@react-native/jest-preset"
      ],
      "fixAvailable": {
        "name": "react-native",
        "version": "0.89.0",
        "isSemVerMajor": true
      }
    },
    "@react-native/virtualized-lists": {
      "name": "@react-native/virtualized-lists",
      "severity": "moderate",
      "isDirect": false,
      "via": [
        "react-native"
      ],
      "effects": [
        "react-native"
```

## server

**Exit code**: 0

**Metadata**:
```json
{
  "vulnerabilities": {
    "info": 0,
    "low": 0,
    "moderate": 0,
    "high": 0,
    "critical": 0,
    "total": 0
  },
  "dependencies": {
    "prod": 8,
    "dev": 171,
    "optional": 106,
    "peer": 35,
    "peerOptional": 0,
    "total": 178
  }
}
```

**Salida cruda (primeras 100 líneas)**:
```
{
  "auditReportVersion": 2,
  "vulnerabilities": {},
  "metadata": {
    "vulnerabilities": {
      "info": 0,
      "low": 0,
      "moderate": 0,
      "high": 0,
      "critical": 0,
      "total": 0
    },
    "dependencies": {
      "prod": 8,
      "dev": 171,
      "optional": 106,
      "peer": 35,
      "peerOptional": 0,
      "total": 178
    }
  }
}

```

## coach-app

**Exit code**: 0

**Metadata**:
```json
{
  "vulnerabilities": {
    "info": 0,
    "low": 0,
    "moderate": 0,
    "high": 0,
    "critical": 0,
    "total": 0
  },
  "dependencies": {
    "prod": 4,
    "dev": 82,
    "optional": 27,
    "peer": 0,
    "peerOptional": 0,
    "total": 85
  }
}
```

**Salida cruda (primeras 100 líneas)**:
```
{
  "auditReportVersion": 2,
  "vulnerabilities": {},
  "metadata": {
    "vulnerabilities": {
      "info": 0,
      "low": 0,
      "moderate": 0,
      "high": 0,
      "critical": 0,
      "total": 0
    },
    "dependencies": {
      "prod": 4,
      "dev": 82,
      "optional": 27,
      "peer": 0,
      "peerOptional": 0,
      "total": 85
    }
  }
}

```

