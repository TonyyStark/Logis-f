# CyberAI SOC Platform

A comprehensive AI-powered Cybersecurity Log Analyzer and Threat Detection Platform built for Security Operations Centers (SOC). The platform ingests logs from Linux, Windows, and Web servers, detects threats using rule-based and ML-based approaches, and presents everything in a professional real-time dashboard.

## Features

- **Log Ingestion**: Upload .log, .txt, .json, .csv, .evtx files with drag-and-drop support
- **Log Parsing**: Automatic log type detection with modular parsers for Linux, Windows, and Web server logs
- **Rule-Based Threat Detection**: 18 detection rules covering brute force, privilege escalation, web attacks, PowerShell abuse, credential dumping, lateral movement, and more
- **ML Anomaly Detection**: Isolation Forest with TF-IDF vectorization for unsupervised anomaly detection
- **Log Clustering**: K-Means clustering to group similar attack patterns
- **MITRE ATT&CK Mapping**: Automatic mapping of detections to MITRE ATT&CK techniques
- **Real-Time Alerts**: WebSocket-based live alert streaming
- **SOC Dashboard**: Professional dark-themed dashboard with interactive charts
- **Live Terminal**: Real-time log monitoring with terminal-style viewer
- **Threat Analytics**: Comprehensive threat intelligence with attacker profiling
- **Windows Security Analytics**: Event ID analysis, PowerShell monitoring, RDP tracking
- **JWT Authentication**: Secure login with role-based access

## Tech Stack

### Backend
- **FastAPI** - High-performance Python web framework
- **SQLAlchemy** - ORM for database operations
- **PostgreSQL** - Primary database
- **Scikit-learn** - Machine learning (Isolation Forest, K-Means, TF-IDF)
- **WebSockets** - Real-time communication
- **python-jose** - JWT token handling
- **passlib** - Password hashing

### Frontend
- **React 19** - UI framework with TypeScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - UI component library
- **Recharts** - Interactive data visualization
- **React Router** - Client-side routing
- **Lucide React** - Icon library

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Frontend web server

## Quick Start

### Prerequisites
- Docker and Docker Compose
- OR: Python 3.11+ and Node.js 20+

### Using Docker Compose (Recommended)

```bash
# Clone and navigate to the project
git clone <repository-url>
cd cyberai-soc-platform

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Manual Setup

#### Backend
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Set up PostgreSQL (or use SQLite for development)
# Update DATABASE_URL in .env

# Run migrations
python -c "from app.database import init_db; init_db()"

# Generate sample data
python generate_samples.py

# Start the server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend
```bash
cd app

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
cyberai-soc-platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application entry
│   │   ├── config.py            # Configuration settings
│   │   ├── database.py          # Database connection
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── auth.py              # JWT authentication
│   │   ├── parsers/             # Log parsers
│   │   │   ├── __init__.py
│   │   │   ├── linux_parser.py
│   │   │   ├── windows_parser.py
│   │   │   ├── web_parser.py
│   │   │   └── generic_parser.py
│   │   ├── detection/           # Threat detection
│   │   │   ├── __init__.py
│   │   │   ├── rules.py         # 18 detection rules
│   │   │   └── mitre_mapping.py
│   │   ├── ml/                  # Machine learning
│   │   │   ├── __init__.py
│   │   │   ├── anomaly_detection.py
│   │   │   └── clustering.py
│   │   ├── websocket/           # WebSocket manager
│   │   │   ├── __init__.py
│   │   │   └── manager.py
│   │   └── routers/             # API endpoints
│   │       ├── __init__.py
│   │       ├── auth.py
│   │       ├── logs.py
│   │       ├── alerts.py
│   │       ├── analytics.py
│   │       └── ml.py
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── generate_samples.py
│   └── .env
├── app/                         # React frontend
│   ├── src/
│   │   ├── pages/               # Dashboard pages
│   │   ├── components/          # Reusable components
│   │   ├── services/            # API & WebSocket services
│   │   ├── types/               # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Current user info

### Logs
- `POST /api/logs/upload` - Upload log file
- `GET /api/logs/search` - Search logs with filters
- `GET /api/logs/recent` - Get recent logs
- `GET /api/logs/types` - Get log source types
- `GET /api/logs/stats` - Get log statistics

### Alerts
- `GET /api/alerts/` - List alerts with filters
- `GET /api/alerts/stats` - Alert statistics
- `GET /api/alerts/{id}` - Get alert details
- `PATCH /api/alerts/{id}` - Update alert status
- `GET /api/alerts/timeline/daily` - Alert timeline

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/analytics/threats` - Threat analytics
- `GET /api/analytics/windows` - Windows security analytics
- `GET /api/analytics/network` - Network analytics

### Machine Learning
- `POST /api/ml/train/anomaly` - Train anomaly detector
- `POST /api/ml/predict/anomaly` - Detect anomalies
- `GET /api/ml/anomalies` - Get detected anomalies
- `POST /api/ml/train/clustering` - Train clustering model
- `GET /api/ml/clusters` - Get cluster information
- `GET /api/ml/model/info` - Model information

### WebSocket
- `WS /ws` - Real-time alert and log streaming

## Detection Rules

The platform includes 18 detection rules:

1. **SSH Brute Force Attack** (RULE-001)
2. **Multiple Failed Logins** (RULE-002)
3. **Suspicious Sudo Usage** (RULE-003)
4. **Windows Privilege Escalation** (RULE-004)
5. **SQL Injection Attempt** (RULE-005)
6. **Cross-Site Scripting (XSS)** (RULE-006)
7. **Path Traversal Attempt** (RULE-007)
8. **Web Scanning Activity** (RULE-008)
9. **Suspicious PowerShell Execution** (RULE-009)
10. **Encoded PowerShell Command** (RULE-010)
11. **Credential Dumping Indicator** (RULE-011)
12. **RDP Brute Force** (RULE-012)
13. **Malware Execution Chain** (RULE-013)
14. **Defender Tampering** (RULE-014)
15. **Possible Lateral Movement** (RULE-015)
16. **Potential Data Exfiltration** (RULE-016)
17. **Port Scanning Activity** (RULE-017)
18. **Suspicious Service Installation** (RULE-018)

## MITRE ATT&CK Coverage

The platform maps detections to MITRE ATT&CK tactics and techniques:

- **Initial Access**: T1190, T1189, T1133
- **Execution**: T1059, T1059.001, T1204.002
- **Persistence**: T1543.003, T1136
- **Privilege Escalation**: T1548, T1055, T1078
- **Defense Evasion**: T1027, T1562.001, T1070
- **Credential Access**: T1110, T1003, T1556
- **Discovery**: T1046, T1083, T1087
- **Lateral Movement**: T1021, T1021.001, T1021.002
- **Exfiltration**: T1041, T1048

## Machine Learning

### Anomaly Detection
- **Algorithm**: Isolation Forest
- **Features**: TF-IDF on raw logs + engineered features (source type, event type, severity, status code, etc.)
- **Dimensionality Reduction**: PCA (20 components)
- **Scoring**: 0-1 anomaly score with confidence metrics

### Clustering
- **Algorithm**: K-Means (configurable clusters)
- **Features**: TF-IDF on combined log fields
- **Output**: Cluster labels with summary statistics

## Supported Log Formats

### Linux
- `/var/log/auth.log` - Authentication logs
- `/var/log/syslog` - System logs
- SSH logs (failed/successful logins, brute force)
- Sudo command logs

### Windows
- Security Event Logs (Event IDs: 4624, 4625, 4634, 4648, 4672, 4688, 4697)
- PowerShell logs (Event IDs: 4103, 4104)
- Sysmon logs (Event IDs: 1-13)
- RDP logs (Event IDs: 1149, 21-25)
- Windows Defender logs

### Web Servers
- Apache access.log and error.log
- Nginx access logs
- Generic HTTP request logs

### Generic
- JSON formatted logs
- Plain text logs with auto-detection

## Environment Variables

### Backend
| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `SECRET_KEY` | JWT secret key | Change in production |
| `DEBUG` | Enable debug mode | `false` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379/0` |

### Frontend
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:8000` |

## Default Credentials

The first user must be registered via the `/register` endpoint or the registration page.

## Screenshots

The platform features a professional SOC-style dark dashboard with:
- Interactive 3D globe visualization (optional)
- Real-time threat monitoring
- MITRE ATT&CK radar charts
- Anomaly score scatter plots
- Terminal-style log viewer
- Glassmorphism UI panels with cyan accent theme

## License

MIT License - See LICENSE file for details.

## Contributing

Contributions are welcome! Please ensure:
- Code follows existing patterns
- Tests are included for new features
- Documentation is updated
- Security best practices are maintained

## Security

This is a security analysis platform. Please note:
- Change default SECRET_KEY in production
- Use strong passwords
- Enable HTTPS in production
- Regularly update dependencies
- Review detection rules for false positives
