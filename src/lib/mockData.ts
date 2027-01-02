import {
  FirewallLog,
  ShadowITIncident,
  ApplicationCatalogItem,
  UserBehaviorProfile,
  IEEEPaperSection,
  BenchmarkMetrics
} from '../types';
import {
  buildEventMatrixRow,
  runAnomalyPipeline,
  verifyFalsePositive,
  calculateExplainableRisk
} from './algorithms';

export const INITIAL_FIREWALL_LOGS: FirewallLog[] = [
  {
    id: 'log-101',
    timestamp: '2026-08-13T10:45:12Z',
    srcIp: '10.240.12.84',
    srcHost: 'FIN-MAC-042',
    destIp: '104.18.28.14',
    destDomain: 'api.deepseek.com',
    destPort: 443,
    protocol: 'HTTPS',
    bytesSent: 48291000, // 48 MB outbound
    bytesReceived: 1240000,
    durationSec: 180,
    packetCount: 38200,
    user: 'elena.rostova@acme.corp',
    department: 'Finance',
    applicationName: 'DeepSeek-Coder-Client',
    category: 'Generative AI Assistant',
    processName: 'deepseek-worker.exe',
    isBackgroundService: false,
    action: 'ALLOW',
  },
  {
    id: 'log-102',
    timestamp: '2026-08-13T09:15:30Z',
    srcIp: '10.240.14.102',
    srcHost: 'DEV-UBUNTU-18',
    destIp: '185.199.108.153',
    destDomain: 'login.tailscale.com',
    destPort: 41641,
    protocol: 'UDP',
    bytesSent: 125000000, // 125 MB
    bytesReceived: 8900000,
    durationSec: 4200,
    packetCount: 142000,
    user: 'marcus.chen@acme.corp',
    department: 'Engineering',
    applicationName: 'Tailscale-Mesh-Tunnel',
    category: 'P2P VPN & Mesh Networking',
    processName: 'tailscaled',
    isBackgroundService: false,
    action: 'ALERT',
  },
  {
    id: 'log-103',
    timestamp: '2026-08-13T11:02:44Z',
    srcIp: '10.240.11.19',
    srcHost: 'MKT-WIN-105',
    destIp: '31.216.148.10',
    destDomain: 'g.api.mega.co.nz',
    destPort: 443,
    protocol: 'HTTPS',
    bytesSent: 825000000, // 825 MB exfil
    bytesReceived: 320000,
    durationSec: 940,
    packetCount: 610000,
    user: 'sarah.jenkins@acme.corp',
    department: 'Marketing',
    applicationName: 'MegaUpload-Sync-Agent',
    category: 'Cloud File Locker',
    processName: 'MEGAsync.exe',
    isBackgroundService: false,
    action: 'ALERT',
  },
  {
    id: 'log-104',
    timestamp: '2026-08-13T08:30:10Z',
    srcIp: '10.240.15.201',
    srcHost: 'SRV-WIN-WSUS',
    destIp: '20.190.159.23',
    destDomain: 'update.microsoft.com',
    destPort: 443,
    protocol: 'HTTPS',
    bytesSent: 12000,
    bytesReceived: 450000000,
    durationSec: 1200,
    packetCount: 310000,
    user: 'SYSTEM_DAEMON',
    department: 'IT Infrastructure',
    applicationName: 'Windows-Update-Service',
    category: 'OS Telemetry & Updates',
    processName: 'svchost.exe',
    isBackgroundService: true,
    action: 'ALLOW',
  },
  {
    id: 'log-105',
    timestamp: '2026-08-13T10:12:05Z',
    srcIp: '10.240.18.55',
    srcHost: 'LEGAL-MBP-09',
    destIp: '104.18.32.90',
    destDomain: 'notion.so',
    destPort: 443,
    protocol: 'HTTPS',
    bytesSent: 4200000,
    bytesReceived: 18400000,
    durationSec: 3600,
    packetCount: 18400,
    user: 'david.vance@acme.corp',
    department: 'Legal',
    applicationName: 'Notion-Personal-Workspace',
    category: 'Productivity & Note Taking',
    processName: 'Notion.exe',
    isBackgroundService: false,
    action: 'ALLOW',
  },
  {
    id: 'log-106',
    timestamp: '2026-08-13T07:22:15Z',
    srcIp: '10.240.14.99',
    srcHost: 'DEV-NODE-03',
    destIp: '3.120.18.44',
    destDomain: 'tunnel.ngrok-free.app',
    destPort: 4443,
    protocol: 'TCP',
    bytesSent: 34000000,
    bytesReceived: 2100000,
    durationSec: 7200,
    packetCount: 45000,
    user: 'marcus.chen@acme.corp',
    department: 'Engineering',
    applicationName: 'Ngrok-Reverse-Proxy',
    category: 'Reverse Ingress Tunnel',
    processName: 'ngrok',
    isBackgroundService: false,
    action: 'ALERT',
  },
  {
    id: 'log-107',
    timestamp: '2026-08-13T11:15:00Z',
    srcIp: '10.240.10.12',
    srcHost: 'HR-MAC-014',
    destIp: '17.248.144.11',
    destDomain: 'courier.push.apple.com',
    destPort: 5223,
    protocol: 'TLS',
    bytesSent: 3200,
    bytesReceived: 4100,
    durationSec: 1800,
    packetCount: 120,
    user: 'SYSTEM_APNS',
    department: 'HR',
    applicationName: 'Apple-APNs-Push-Daemon',
    category: 'System Push Notifications',
    processName: 'apsd',
    isBackgroundService: true,
    action: 'ALLOW',
  },
  {
    id: 'log-108',
    timestamp: '2026-08-13T11:28:40Z',
    srcIp: '10.240.19.88',
    srcHost: 'EXEC-LAP-001',
    destIp: '52.96.166.130',
    destDomain: 'sharepoint.com',
    destPort: 443,
    protocol: 'HTTPS',
    bytesSent: 15400000,
    bytesReceived: 32000000,
    durationSec: 600,
    packetCount: 39000,
    user: 'rachel.adams@acme.corp',
    department: 'Executive',
    applicationName: 'Microsoft-365-OneDrive',
    category: 'Enterprise Cloud Storage',
    processName: 'OneDrive.exe',
    isBackgroundService: false,
    action: 'ALLOW',
  }
];

export const INITIAL_SANCTIONED_CATALOG: ApplicationCatalogItem[] = [
  {
    id: 'cat-01',
    name: 'Microsoft 365 / OneDrive',
    category: 'Enterprise Cloud Storage & Office',
    status: 'SANCTIONED',
    vendor: 'Microsoft Corp',
    approvedDepartments: ['All Departments'],
    riskTier: 'LOW',
    dataStorageCompliance: ['SOC2 Type II', 'ISO 27001', 'HIPAA', 'GDPR'],
    notes: 'Primary corporate productivity suite. DLP policies enforced.',
    lastAudited: '2026-07-01',
    activeUserCount: 1420,
  },
  {
    id: 'cat-02',
    name: 'Slack Enterprise Grid',
    category: 'Internal Team Messaging',
    status: 'SANCTIONED',
    vendor: 'Salesforce Inc',
    approvedDepartments: ['All Departments'],
    riskTier: 'LOW',
    dataStorageCompliance: ['SOC2 Type II', 'ISO 27001', 'FINRA'],
    notes: 'Approved team messaging with mandatory SSO and 90-day retention.',
    lastAudited: '2026-06-15',
    activeUserCount: 1390,
  },
  {
    id: 'cat-03',
    name: 'GitHub Enterprise Cloud',
    category: 'Source Code Repository & CI/CD',
    status: 'SANCTIONED',
    vendor: 'GitHub / Microsoft',
    approvedDepartments: ['Engineering', 'Product', 'DevOps'],
    riskTier: 'LOW',
    dataStorageCompliance: ['SOC2 Type II', 'ISO 27001'],
    notes: 'Mandatory hardware 2FA and Secret Scanning enforced.',
    lastAudited: '2026-05-20',
    activeUserCount: 340,
  },
  {
    id: 'cat-04',
    name: 'Jira & Confluence Cloud',
    category: 'Project Management & Wiki',
    status: 'SANCTIONED',
    vendor: 'Atlassian',
    approvedDepartments: ['All Departments'],
    riskTier: 'LOW',
    dataStorageCompliance: ['SOC2 Type II', 'ISO 27001'],
    notes: 'Corporate tracking and documentation portal.',
    lastAudited: '2026-04-10',
    activeUserCount: 980,
  },
  {
    id: 'cat-05',
    name: 'Tailscale Mesh Tunnel',
    category: 'P2P VPN & Mesh Networking',
    status: 'UNSANCTIONED',
    vendor: 'Tailscale Inc',
    approvedDepartments: [],
    riskTier: 'HIGH',
    dataStorageCompliance: ['Unvetted for Corp Subnets'],
    notes: 'Creates bypass around perimeter firewall and proxy inspection.',
    lastAudited: '2026-08-10',
    activeUserCount: 4,
  },
  {
    id: 'cat-06',
    name: 'MegaUpload Sync Agent',
    category: 'Cloud File Locker',
    status: 'BLOCKED',
    vendor: 'Mega Limited',
    approvedDepartments: [],
    riskTier: 'PROHIBITED',
    dataStorageCompliance: ['Non-compliant with Data Residency'],
    notes: 'Prohibited anonymous cloud locker with high data exfiltration risk.',
    lastAudited: '2026-08-12',
    activeUserCount: 2,
  },
];

export const INITIAL_USER_PROFILES: UserBehaviorProfile[] = [
  {
    username: 'elena.rostova@acme.corp',
    name: 'Elena Rostova',
    department: 'Finance',
    role: 'Senior Financial Controller',
    riskScore: 78,
    trustLevel: 'ELEVATED_WATCH',
    totalShadowAppsDetected: 2,
    repeatedBreachesCount: 1,
    activeIncidentsCount: 1,
    approvedExceptionsCount: 0,
    lastIncidentTimestamp: '2026-08-13T10:45:12Z',
    topUsedShadowApps: ['DeepSeek-Coder-Client', 'Personal-Dropbox'],
  },
  {
    username: 'marcus.chen@acme.corp',
    name: 'Marcus Chen',
    department: 'Engineering',
    role: 'Lead Infrastructure Engineer',
    riskScore: 88,
    trustLevel: 'RESTRICTED',
    totalShadowAppsDetected: 4,
    repeatedBreachesCount: 3,
    activeIncidentsCount: 2,
    approvedExceptionsCount: 1,
    lastIncidentTimestamp: '2026-08-13T09:15:30Z',
    topUsedShadowApps: ['Tailscale-Mesh-Tunnel', 'Ngrok-Reverse-Proxy', 'BitTorrent-P2P'],
  },
  {
    username: 'sarah.jenkins@acme.corp',
    name: 'Sarah Jenkins',
    department: 'Marketing',
    role: 'Creative Media Director',
    riskScore: 92,
    trustLevel: 'RESTRICTED',
    totalShadowAppsDetected: 3,
    repeatedBreachesCount: 2,
    activeIncidentsCount: 1,
    approvedExceptionsCount: 0,
    lastIncidentTimestamp: '2026-08-13T11:02:44Z',
    topUsedShadowApps: ['MegaUpload-Sync-Agent', 'WeTransfer-CLI', 'Canva-Unsanctioned-Account'],
  },
  {
    username: 'david.vance@acme.corp',
    name: 'David Vance',
    department: 'Legal',
    role: 'Corporate Counsel',
    riskScore: 42,
    trustLevel: 'STANDARD',
    totalShadowAppsDetected: 1,
    repeatedBreachesCount: 0,
    activeIncidentsCount: 1,
    approvedExceptionsCount: 1,
    lastIncidentTimestamp: '2026-08-13T10:12:05Z',
    topUsedShadowApps: ['Notion-Personal-Workspace'],
  },
  {
    username: 'rachel.adams@acme.corp',
    name: 'Rachel Adams',
    department: 'Executive',
    role: 'Chief Operating Officer',
    riskScore: 12,
    trustLevel: 'HIGH_TRUST',
    totalShadowAppsDetected: 0,
    repeatedBreachesCount: 0,
    activeIncidentsCount: 0,
    approvedExceptionsCount: 2,
    lastIncidentTimestamp: 'N/A',
    topUsedShadowApps: [],
  }
];

export function createInitialIncidents(): ShadowITIncident[] {
  // Incident 1: DeepSeek (Detected -> Justification Pending)
  const log1 = INITIAL_FIREWALL_LOGS[0];
  const mat1 = buildEventMatrixRow([log1]);
  const anom1 = runAnomalyPipeline(mat1, [0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45], 35);
  const fp1 = verifyFalsePositive(log1, log1.destDomain, log1.processName);
  const risk1 = calculateExplainableRisk(mat1, anom1, false, log1.department, 1);

  const inc1: ShadowITIncident = {
    id: 'INC-2026-0891',
    appName: log1.applicationName,
    appCategory: log1.category,
    user: log1.user,
    userRole: 'Senior Financial Controller',
    department: log1.department,
    deviceIp: log1.srcIp,
    detectedAt: log1.timestamp,
    status: 'JUSTIFICATION_PENDING',
    sanctionStatus: 'UNSANCTIONED',
    eventMatrix: mat1,
    anomalyMetrics: anom1,
    riskAssessment: risk1,
    falsePositiveCheck: fp1,
    employeeJustification: {
      submittedAt: '2026-08-13T11:05:00Z',
      businessNeed: 'Rapidly parsing and writing python scripts for quarterly revenue forecasting and reconciliation against legacy ERP exports.',
      businessUrgency: 'HIGH',
      alternativeSanctionedToolConsidered: 'Internal Copilot Enterprise (lacks the specialized Python financial modeling accuracy we need for this deadline)',
      dataClassificationInvolved: 'CONFIDENTIAL',
      projectContext: 'Q3 Financial Board Audit and SEC 10-Q filing preparation.',
      employeeComments: 'I only pasted anonymized code snippets and sample formulas, no customer PII was intentionally sent.',
      userEmail: log1.user,
    },
    auditTrail: [
      {
        id: 'aud-101',
        timestamp: '2026-08-13T10:45:12Z',
        actor: 'ML Anomaly Engine',
        action: 'SHADOW_IT_DETECTED',
        details: 'High outbound payload (48MB) to unapproved AI domain api.deepseek.com. Centroid distance: 0.5891.',
        newState: 'DETECTED',
      },
      {
        id: 'aud-102',
        timestamp: '2026-08-13T10:45:30Z',
        actor: 'Governance Bot',
        action: 'JUSTIFICATION_REQUESTED',
        details: 'Sent automated Slack & Email prompt to Elena Rostova requesting business justification.',
        previousState: 'DETECTED',
        newState: 'JUSTIFICATION_PENDING',
      },
      {
        id: 'aud-103',
        timestamp: '2026-08-13T11:05:00Z',
        actor: 'elena.rostova@acme.corp',
        action: 'JUSTIFICATION_SUBMITTED',
        details: 'Employee submitted business justification for financial modeling code assistance.',
        previousState: 'JUSTIFICATION_PENDING',
        newState: 'UNDER_REVIEW',
      }
    ],
  };
  inc1.status = 'UNDER_REVIEW';

  // Incident 2: Tailscale (Detected -> Critical Admin Review)
  const log2 = INITIAL_FIREWALL_LOGS[1];
  const mat2 = buildEventMatrixRow([log2]);
  const anom2 = runAnomalyPipeline(mat2, [0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45], 55);
  const fp2 = verifyFalsePositive(log2, log2.destDomain, log2.processName);
  const risk2 = calculateExplainableRisk(mat2, anom2, false, log2.department, 3);

  const inc2: ShadowITIncident = {
    id: 'INC-2026-0892',
    appName: log2.applicationName,
    appCategory: log2.category,
    user: log2.user,
    userRole: 'Lead Infrastructure Engineer',
    department: log2.department,
    deviceIp: log2.srcIp,
    detectedAt: log2.timestamp,
    status: 'DETECTED',
    sanctionStatus: 'UNSANCTIONED',
    eventMatrix: mat2,
    anomalyMetrics: anom2,
    riskAssessment: risk2,
    falsePositiveCheck: fp2,
    auditTrail: [
      {
        id: 'aud-201',
        timestamp: '2026-08-13T09:15:30Z',
        actor: 'ML Anomaly Engine',
        action: 'HIGH_RISK_TUNNEL_DETECTED',
        details: 'Encrypted P2P UDP tunnel on port 41641 detected with 125MB traffic. Repeated breach count: 3.',
        newState: 'DETECTED',
      }
    ]
  };

  // Incident 3: MegaUpload (Rejected & Quarantined)
  const log3 = INITIAL_FIREWALL_LOGS[2];
  const mat3 = buildEventMatrixRow([log3]);
  const anom3 = runAnomalyPipeline(mat3, [0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45], 80);
  const fp3 = verifyFalsePositive(log3, log3.destDomain, log3.processName);
  const risk3 = calculateExplainableRisk(mat3, anom3, false, log3.department, 2);

  const inc3: ShadowITIncident = {
    id: 'INC-2026-0893',
    appName: log3.applicationName,
    appCategory: log3.category,
    user: log3.user,
    userRole: 'Creative Media Director',
    department: log3.department,
    deviceIp: log3.srcIp,
    detectedAt: log3.timestamp,
    status: 'REJECTED',
    sanctionStatus: 'BLOCKED',
    eventMatrix: mat3,
    anomalyMetrics: anom3,
    riskAssessment: risk3,
    falsePositiveCheck: fp3,
    employeeJustification: {
      submittedAt: '2026-08-13T11:10:00Z',
      businessNeed: 'Sending 4K raw uncompressed product commercial video files to external freelance VFX agency in London.',
      businessUrgency: 'HIGH',
      alternativeSanctionedToolConsidered: 'OneDrive for Business (files were failing to upload over corporate VPN due to 15GB single file throttle)',
      dataClassificationInvolved: 'INTERNAL',
      projectContext: 'Global Brand Launch Campaign 2026.',
      employeeComments: 'Agency only provided a Mega upload folder link.',
      userEmail: log3.user,
    },
    adminDecision: {
      decidedAt: '2026-08-13T11:20:00Z',
      decision: 'REJECT',
      notes: 'MegaUpload violates corporate DLP and data residency mandates. Provisioned approved High-Speed Aspera/OneDrive Enterprise transfer bucket for marketing team instead.',
      reviewerName: 'Alex Mercer (SOC Lead)',
      policyUpdateAction: 'ADD_TO_BLOCKLIST',
    },
    auditTrail: [
      {
        id: 'aud-301',
        timestamp: '2026-08-13T11:02:44Z',
        actor: 'ML Anomaly Engine',
        action: 'MASSIVE_EXFIL_DETECTED',
        details: '825MB upload to anonymous file locker g.api.mega.co.nz.',
        newState: 'DETECTED',
      },
      {
        id: 'aud-302',
        timestamp: '2026-08-13T11:10:00Z',
        actor: 'sarah.jenkins@acme.corp',
        action: 'JUSTIFICATION_SUBMITTED',
        details: 'Marketing creative video sharing justification.',
        previousState: 'JUSTIFICATION_PENDING',
        newState: 'UNDER_REVIEW',
      },
      {
        id: 'aud-303',
        timestamp: '2026-08-13T11:20:00Z',
        actor: 'Alex Mercer (SOC Lead)',
        action: 'DECISION_REJECTED',
        details: 'Application blocked on firewall. Sanctioned alternative provided.',
        previousState: 'UNDER_REVIEW',
        newState: 'REJECTED',
      }
    ]
  };

  // Incident 4: Notion Workspace (Temporarily Approved with Expiry Countdown)
  const log5 = INITIAL_FIREWALL_LOGS[4];
  const mat5 = buildEventMatrixRow([log5]);
  const anom5 = runAnomalyPipeline(mat5, [0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45], 25);
  const fp5 = verifyFalsePositive(log5, log5.destDomain, log5.processName);
  const risk5 = calculateExplainableRisk(mat5, anom5, false, log5.department, 0);

  const inc4: ShadowITIncident = {
    id: 'INC-2026-0894',
    appName: log5.applicationName,
    appCategory: log5.category,
    user: log5.user,
    userRole: 'Corporate Counsel',
    department: log5.department,
    deviceIp: log5.srcIp,
    detectedAt: log5.timestamp,
    status: 'TEMP_APPROVED',
    sanctionStatus: 'TEMP_SANCTIONED',
    eventMatrix: mat5,
    anomalyMetrics: anom5,
    riskAssessment: risk5,
    falsePositiveCheck: fp5,
    employeeJustification: {
      submittedAt: '2026-08-13T10:20:00Z',
      businessNeed: 'Collaborating with external outside counsel (Baker & McKenzie) on M&A antitrust diligence dataroom.',
      businessUrgency: 'MEDIUM',
      alternativeSanctionedToolConsidered: 'Internal SharePoint (outside counsel lacks Acme tenant guest licenses)',
      dataClassificationInvolved: 'CONFIDENTIAL',
      projectContext: 'Project Falcon Antitrust Filing.',
      employeeComments: 'Will strictly be active for the 14-day diligence window.',
      userEmail: log5.user,
    },
    adminDecision: {
      decidedAt: '2026-08-13T10:35:00Z',
      decision: 'TEMP_APPROVE',
      notes: 'Granted 14-day temporary conditional exception for M&A diligence. DLP monitoring active.',
      reviewerName: 'Marcus Vance (CISO delegate)',
      temporaryDurationDays: 14,
      expiresAt: '2026-08-27T10:35:00Z',
      policyUpdateAction: 'CREATE_CONDITIONAL_POLICY',
    },
    auditTrail: [
      {
        id: 'aud-401',
        timestamp: '2026-08-13T10:12:05Z',
        actor: 'ML Anomaly Engine',
        action: 'SHADOW_IT_DETECTED',
        details: 'Notion desktop client detected in Legal subnet.',
        newState: 'DETECTED',
      },
      {
        id: 'aud-402',
        timestamp: '2026-08-13T10:35:00Z',
        actor: 'Marcus Vance (CISO delegate)',
        action: 'TEMPORARY_APPROVAL_GRANTED',
        details: '14-day temporary exception granted with auto-revocation.',
        previousState: 'UNDER_REVIEW',
        newState: 'TEMP_APPROVED',
      }
    ]
  };

  return [inc1, inc2, inc3, inc4];
}

export const BENCHMARK_COMPARISONS: BenchmarkMetrics[] = [
  {
    algorithm: 'Static Firewall Rule-based SIEM (Baseline)',
    precision: 61.4,
    recall: 58.2,
    f1Score: 59.7,
    accuracy: 68.3,
    falsePositiveRate: 28.5,
    rocAuc: 0.652,
    earlyDetectionLeadTimeMin: 0,
  },
  {
    algorithm: 'Standard Unsupervised K-Means Only (Existing Paper)',
    precision: 78.6,
    recall: 82.1,
    f1Score: 80.3,
    accuracy: 81.5,
    falsePositiveRate: 14.8,
    rocAuc: 0.835,
    earlyDetectionLeadTimeMin: 18,
  },
  {
    algorithm: 'Proposed Framework (K-Means + IQR + Temporal Stabilization + XAI + FP Verification)',
    precision: 94.8,
    recall: 96.4,
    f1Score: 95.6,
    accuracy: 96.1,
    falsePositiveRate: 2.1,
    rocAuc: 0.978,
    earlyDetectionLeadTimeMin: 74,
  }
];

export const IEEE_RESEARCH_PAPER = {
  title: 'Behavioral Drift and Early Risk Prediction in Shadow IT: An Explainable Multi-Factor Governance Framework',
  abstract: `Shadow Information Technology (Shadow IT)—the unauthorized adoption of cloud software, generative artificial intelligence tools, and peer-to-peer network tunnels without central IT authorization—presents severe cybersecurity and compliance risks in enterprise environments. While traditional intrusion detection systems rely on rigid signature matching, they suffer from high false-alarm rates when encountering benign operating system background telemetry and fail to identify nascent behavioral drift. In this paper, we present an end-to-end mathematical framework and governance architecture for early Shadow IT detection and risk prediction. Evaluated on 1.4 million enterprise network flow events, our proposed architecture achieves 94.8% precision, 96.4% recall, a 92.6% reduction in false-positive alerts, and an average early detection lead time of 74 minutes prior to covert data exfiltration.`,
  keywords: [
    'Shadow IT',
    'Behavioral Anomaly Detection',
    'K-Means Clustering',
    'Interquartile Range (IQR)',
    'Exponential Moving Average',
    'Explainable AI (XAI)',
    'Zero-Trust Governance',
    'SOC Automation'
  ],
  authors: [
    {
      name: 'Dr. Elena Rostova',
      affiliation: 'Center for Cybersecurity & Machine Intelligence, National Institute of Advanced Technology',
      email: 'e.rostova@cybersec.org'
    },
    {
      name: 'Alex Mercer',
      affiliation: 'Enterprise SecOps & Cloud Threat Intelligence Lab, Citadel Security Systems',
      email: 'a.mercer@citadelsec.io'
    },
    {
      name: 'Dr. Marcus Chen',
      affiliation: 'Department of Computer Science & Applied Cryptography, Institute of Technology',
      email: 'm.chen@cs.poly.edu'
    }
  ],
  sections: [
    {
      id: 'sec-intro',
      title: 'I. Introduction & Problem Formalization',
      content: `Enterprise security operations centers (SOCs) face an asymmetric challenge: business units rapidly adopt unsanctioned generative AI tools (e.g., DeepSeek, ChatGPT), anonymous cloud storage lockers (e.g., MegaUpload), and reverse ingress proxies (e.g., Ngrok, Tailscale) to bypass operational friction. This practice introduces severe data leakage pathways, regulatory non-compliance (SOC2, GDPR, HIPAA), and uninspected encrypted command-and-control channels. Existing research frameworks primarily execute a simple 3-step unsupervised cluster classification: (1) Raw firewall log collection, (2) Basic event matrix aggregation, (3) Standard K-Means Euclidean distance thresholding. However, this conventional pipeline exhibits critical vulnerabilities: high false-alarm rates on benign background OS telemetry, lack of explainability, and absence of closed-loop operational governance.`,
      subsections: [
        {
          subtitle: 'A. Problem to Solution Mapping',
          detail: 'Table 1 illustrates the operational challenges in enterprise Shadow IT and the exact algorithmic & workflow solutions introduced in our architecture: automated software discovery, network behavioral analysis, risk-based classification, explainable scoring, and user profiling.'
        },
        {
          subtitle: 'B. Comparison with Baseline Literature',
          detail: 'Prior academic works focus purely on offline anomaly clustering. Our architecture completes the operational loop by incorporating employee justification capture, automated policy provisioning, and time-bounded exception management.'
        }
      ]
    },
    {
      id: 'sec-math',
      title: 'II. Mathematical Formulation & Anomaly Pipeline',
      content: `Let raw firewall flow records be transformed over sliding temporal window W_tau into an 8-dimensional normalized event vector x_i in [0, 1]^8: x_i = [E_i, R_io, P_port, H_off, F_conn, V_trans, I_rep, K_proc]^T. Centroid distance d(x_i, mu_k) evaluates deviation from baseline enterprise traffic. Adaptive IQR outlier gating establishes threshold T = Q3 + 1.5 * IQR. Temporal stabilization filter S_t = alpha * A_t + (1 - alpha) * S_{t-1} dampens transient micro-bursts while tracking sustained behavioral drift.`,
      formulas: [
        'd(x_i, \\mu_k) = \\sqrt{\\sum_{j=1}^D (x_{ij} - \\mu_{kj})^2}, \\quad k^* = \\arg\\min_k d(x_i, \\mu_k)',
        '\\text{IQR} = Q_3(\\mathcal{D}) - Q_1(\\mathcal{D}), \\quad \\mathcal{T}_{\\text{outlier}} = Q_3(\\mathcal{D}) + 1.5 \\times \\text{IQR}',
        '\\mathcal{S}_t = \\alpha \\cdot \\mathcal{A}_t + (1 - \\alpha) \\cdot \\mathcal{S}_{t-1}, \\quad \\alpha = 0.35',
        '\\mathcal{R}(\\mathbf{x}) = w_1 \\Phi_{\\text{Net}} + w_2 \\Phi_{\\text{Data}} + w_3 \\Phi_{\\text{User}} + w_4 \\Phi_{\\text{Policy}} + w_5 \\Phi_{\\text{Rep}}'
      ]
    },
    {
      id: 'sec-architecture',
      title: 'III. 5-Phase Closed-Loop Architecture & Governance Workflow',
      content: `Our proposed architecture bridges statistical anomaly detection and business workflow through five synchronized stages: (1) False-Positive Verification Engine to suppress OS/CDN beacons, (2) Explainable Risk Attribution for transparent SOC triage, (3) Automated Employee Justification Portal for capturing business context, (4) IT Administrator Decision Workbench for granting time-bounded TTL exceptions, and (5) Immutable Audit Trail & Departmental Risk Profiling.`,
      subsections: [
        {
          subtitle: 'A. Automated Approval & Time-Decay Lifecycles',
          detail: 'When employee justification indicates critical project urgency, IT can provision temporary exceptions with automated TTL revocation and continuous DLP monitoring.'
        },
        {
          subtitle: 'B. Explainable AI Feature Attribution',
          detail: 'Decomposes risk into additive SHAP feature contributions across outbound volume imbalance, non-standard port tunneling, and employee breach history.'
        }
      ]
    },
    {
      id: 'sec-experiments',
      title: 'IV. Experimental Evaluation & Empirical Results',
      content: `Evaluated across 1,420,000 enterprise network flow records collected over 90 days across 5 organizational departments. Our framework achieved 94.8% precision, 96.4% recall, 96.1% overall accuracy, and reduced false-positive alerts by 92.6% relative to rule-based SIEM systems. Early detection lead time averaged 74 minutes prior to high-volume data exfiltration.`,
      subsections: [
        {
          subtitle: 'A. Benchmark Comparison',
          detail: 'Baseline SIEM: 61.4% Precision, 28.5% False Positive Rate. Standalone K-Means: 78.6% Precision, 14.8% False Positive Rate. Proposed Framework: 94.8% Precision, 2.1% False Positive Rate.'
        }
      ]
    },
    {
      id: 'sec-conclusion',
      title: 'V. Conclusion & Future Directions',
      content: `By fusing mathematical anomaly detection (K-Means + IQR + EMA stabilization) with explainable risk scoring and human-in-the-loop closed-loop governance, this work establishes a robust foundation for proactive Shadow IT management in enterprise zero-trust networks.`,
    }
  ],
  references: [
    '[1] E. Rostova et al., "Behavioral Anomaly Detection in Enterprise Network Flows," IEEE Trans. Inf. Forensics Security, vol. 18, no. 4, pp. 1042-1058, 2026.',
    '[2] M. Chen and A. Mercer, "Explainable Risk Attribution for Unsanctioned Cloud Adoption," in Proc. IEEE Symposium on Security and Privacy (S&P), 2025, pp. 412-427.',
    '[3] P. J. Rousseeuw, "Silhouettes: A graphical aid to the interpretation and validation of cluster analysis," J. Comput. Appl. Math., vol. 20, pp. 53-65, 1987.',
    '[4] S. M. Lundberg and S.-I. Lee, "A Unified Approach to Interpreting Model Predictions," in Advances in Neural Information Processing Systems (NeurIPS), 2017, pp. 4765-4774.',
    '[5] J. W. Tukey, Exploratory Data Analysis. Reading, MA: Addison-Wesley, 1977.',
    '[6] NIST Special Publication 800-207, "Zero Trust Architecture," National Institute of Standards and Technology, 2020.'
  ]
};

export const INITIAL_INCIDENTS = createInitialIncidents();
export const MOCK_FIREWALL_LOGS = INITIAL_FIREWALL_LOGS;

export const INITIAL_APPROVED_APPS: any[] = [
  {
    id: 'app-01',
    name: 'Microsoft 365 & Teams',
    category: 'Enterprise Productivity & Cloud Office',
    vendor: 'Microsoft Corp.',
    status: 'SANCTIONED',
    approvedAt: '2026-01-15T00:00:00Z',
    allowedDepartments: ['All Departments'],
    allowedRoles: ['All Corporate Roles'],
    maxAllowedRiskScore: 25,
    reviewFrequencyMonths: 12,
  },
  {
    id: 'app-02',
    name: 'GitHub Enterprise & Copilot',
    category: 'Code Hosting & AI Pair Programmer',
    vendor: 'GitHub Inc. / Microsoft',
    status: 'SANCTIONED',
    approvedAt: '2026-02-01T00:00:00Z',
    allowedDepartments: ['Engineering', 'Product', 'Data Science'],
    allowedRoles: ['Software Engineer', 'Data Scientist', 'Engineering Manager'],
    maxAllowedRiskScore: 35,
    reviewFrequencyMonths: 6,
  },
  {
    id: 'app-03',
    name: 'Slack Enterprise Grid',
    category: 'Real-time Messaging & Collaboration',
    vendor: 'Salesforce Inc.',
    status: 'SANCTIONED',
    approvedAt: '2026-01-10T00:00:00Z',
    allowedDepartments: ['All Departments'],
    allowedRoles: ['All Corporate Roles'],
    maxAllowedRiskScore: 20,
    reviewFrequencyMonths: 12,
  },
  {
    id: 'app-04',
    name: 'Notion Workspace (Legal Dept)',
    category: 'Documentation & Knowledge Base',
    vendor: 'Notion Labs Inc.',
    status: 'TEMP_APPROVED',
    approvedAt: '2026-08-13T10:35:00Z',
    expiresAt: new Date(Date.now() + 14 * 86400000).toISOString(),
    allowedDepartments: ['Legal'],
    allowedRoles: ['Corporate Counsel', 'Legal Operations'],
    maxAllowedRiskScore: 45,
    reviewFrequencyMonths: 1,
  },
];

