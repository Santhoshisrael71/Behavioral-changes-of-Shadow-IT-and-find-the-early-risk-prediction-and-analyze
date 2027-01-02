// High-fidelity pre-configured templates and multi-format schemas for Shadow IT governance

export interface JustificationTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  badge: string;
  data: {
    businessNeed: string;
    businessUrgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL_PROJECT';
    alternativeSanctionedToolConsidered: string;
    dataClassificationInvolved: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED_PII_FINANCIAL';
    projectContext: string;
    employeeComments: string;
  };
}

export const JUSTIFICATION_TEMPLATES: JustificationTemplate[] = [
  {
    id: 'ai-research',
    name: 'GenAI & Specialized LLM Evaluation',
    category: 'Artificial Intelligence & Data Science',
    badge: 'AI Research',
    description: 'Specialized deep learning model evaluation for code synthesis & unstructured financial data extraction.',
    data: {
      businessNeed: 'Conducting benchmark evaluation of DeepSeek / Claude Code models for automating legacy SQL migration scripts where Microsoft 365 Copilot lacks specialized AST syntax mapping.',
      businessUrgency: 'HIGH',
      alternativeSanctionedToolConsidered: 'Corporate Copilot & Azure OpenAI (lacks full syntax tree transformation capabilities for Cobol/Fortran legacy pipelines)',
      dataClassificationInvolved: 'INTERNAL',
      projectContext: 'Q3 Enterprise Database Modernization & Automation Pipeline',
      employeeComments: 'All queries are run on obfuscated dummy schemas; no API credentials, private customer keys, or production data are transmitted.',
    }
  },
  {
    id: 'client-sla',
    name: 'Urgent Client RFP & Contractual SLA',
    category: 'Client Services & Consulting',
    badge: 'Critical SLA',
    description: 'Time-critical deliverable requiring external client tooling to satisfy contractual deadlines.',
    data: {
      businessNeed: 'External client banking audit requires bi-directional data exchange via their proprietary encrypted web client. Inability to access tool breaches Friday 5PM contract SLA ($250k penalty).',
      businessUrgency: 'CRITICAL_PROJECT',
      alternativeSanctionedToolConsidered: 'SharePoint External Portal (Client InfoSec strictly rejected our corporate link and requires their own endpoint)',
      dataClassificationInvolved: 'CONFIDENTIAL',
      projectContext: 'Citadel Financial Group Master Services Agreement Audit',
      employeeComments: 'Requesting temporary 7-day exception to complete mandatory regulatory compliance submission.',
    }
  },
  {
    id: 'dev-ingress',
    name: 'Developer Ingress Tunnel & Microservice Sandbox',
    category: 'Engineering & DevOps',
    badge: 'Dev Sandbox',
    description: 'Local webhook testing and microservice reverse proxy tunneling (Ngrok / Cloudflare Tunnel / Tailscale).',
    data: {
      businessNeed: 'Local developer sandbox requires receiving inbound Stripe / GitHub OAuth webhooks on localhost port 3000 to debug authentication race conditions before staging deployment.',
      businessUrgency: 'MEDIUM',
      alternativeSanctionedToolConsidered: 'AWS Direct Connect & Staging Load Balancer (adds 4-hour redeploy cycles per code iteration)',
      dataClassificationInvolved: 'INTERNAL',
      projectContext: 'Payments Gateway Microservice Refactoring (PR #4182)',
      employeeComments: 'Tunnel binds strictly to loopback interface 127.0.0.1; payload logging and public search indexing are disabled via ngrok config.',
    }
  },
  {
    id: 'partner-sharing',
    name: 'Zero-Knowledge External Partner Locker',
    category: 'Legal & Procurement',
    badge: 'Partner Vault',
    description: 'Secure multi-party cryptographic data sharing with external legal counsel and M&A auditors.',
    data: {
      businessNeed: 'Outside antitrust counsel requires exchanging encrypted merger discovery depositions through a zero-knowledge E2EE cloud vault with biometric keys.',
      businessUrgency: 'HIGH',
      alternativeSanctionedToolConsidered: 'Internal Box Enterprise (External law firm firewall blocks Box uploads from outside subnets)',
      dataClassificationInvolved: 'RESTRICTED_PII_FINANCIAL',
      projectContext: 'Project Atlas: Cross-Border Regulatory Discovery',
      employeeComments: 'All files pre-encrypted with GPG AES-256 prior to vault upload; keys managed through 1Password Enterprise vault.',
    }
  },
  {
    id: 'legacy-converter',
    name: 'Proprietary Media / CAD / DICOM Format Converter',
    category: 'Design & Operations',
    badge: 'Format Converter',
    description: 'Processing high-resolution vector assets, 3D point-clouds, or medical imaging files.',
    data: {
      businessNeed: 'Need to convert 45GB of proprietary medical scanner DICOM point-cloud imagery to open OBJ/GLTF format for the client UX visualization engine.',
      businessUrgency: 'MEDIUM',
      alternativeSanctionedToolConsidered: 'Adobe Creative Cloud (Does not natively support the proprietary medical scanner byte streams)',
      dataClassificationInvolved: 'INTERNAL',
      projectContext: 'BioMed Imaging Dashboard v3.0 Release',
      employeeComments: 'All patient identifiers scrubbed by hospital source; dataset is fully synthetic and anonymized.',
    }
  },
  {
    id: 'blank-custom',
    name: 'Custom / Free-form Justification Template',
    category: 'General Corporate',
    badge: 'Free Form',
    description: 'Clean slate formatted template with standardized compliance guidelines.',
    data: {
      businessNeed: '',
      businessUrgency: 'MEDIUM',
      alternativeSanctionedToolConsidered: '',
      dataClassificationInvolved: 'INTERNAL',
      projectContext: '',
      employeeComments: '',
    }
  }
];

export interface AdminDecisionTemplate {
  id: string;
  title: string;
  decision: 'APPROVE' | 'TEMP_APPROVE' | 'REJECT' | 'QUARANTINE' | 'FALSE_POSITIVE';
  durationDays?: number;
  policyUpdateAction: 'ADD_TO_SANCTIONED' | 'ADD_TO_BLOCKLIST' | 'UPDATE_WHITELIST' | 'CREATE_CONDITIONAL_POLICY';
  reviewerName: string;
  notes: string;
  badge: string;
  riskThreshold: string;
}

export const ADMIN_DECISION_TEMPLATES: AdminDecisionTemplate[] = [
  {
    id: 'temp-14d-sandbox',
    title: '14-Day Developer Sandbox with DLP Logging',
    decision: 'TEMP_APPROVE',
    durationDays: 14,
    policyUpdateAction: 'CREATE_CONDITIONAL_POLICY',
    reviewerName: 'Alex Mercer (Lead SecOps Analyst)',
    notes: 'Granted 14-day temporary developer exemption. Continuous firewall DLP enabled to monitor payload entropy and block egress spikes >50MB. Auto-revocation scheduled in 14 days.',
    badge: '14d TTL Sandbox',
    riskThreshold: 'Risk < 65'
  },
  {
    id: 'temp-30d-client',
    title: '30-Day Project Milestoned Exemption',
    decision: 'TEMP_APPROVE',
    durationDays: 30,
    policyUpdateAction: 'CREATE_CONDITIONAL_POLICY',
    reviewerName: 'Sarah Lin (VP of Information Security)',
    notes: 'Authorized 30-day client deliverable exception based on verified executive sponsor business justification. Conditional access restricted to Finance subnet.',
    badge: '30d Milestone',
    riskThreshold: 'Risk < 50'
  },
  {
    id: 'full-sanction-sso',
    title: 'Enterprise Sanctioning & Okta/Azure SSO Enrollment',
    decision: 'APPROVE',
    policyUpdateAction: 'ADD_TO_SANCTIONED',
    reviewerName: 'Marcus Chen (Enterprise Architect & SecOps Lead)',
    notes: 'Approved application for enterprise software catalog. Ticket #ITSEC-9021 dispatched to IAM team for SAML 2.0 / SCIM auto-provisioning through Okta SSO.',
    badge: 'Permanent Sanction',
    riskThreshold: 'Vendor SOC2 Verified'
  },
  {
    id: 'strict-quarantine',
    title: 'Immediate Firewall Quarantine & Sanctioned Tool Redirection',
    decision: 'QUARANTINE',
    policyUpdateAction: 'ADD_TO_BLOCKLIST',
    reviewerName: 'Citadel SecOps Automated Policy Engine',
    notes: 'High risk anomalous behavioral drift detected. Immediate egress termination enacted. Workstation network traffic routed to corporate warning captive portal with sanctioned tool alternatives.',
    badge: 'Hard Block & Isolate',
    riskThreshold: 'Risk >= 70'
  },
  {
    id: 'kernel-fp-suppress',
    title: 'Benign Telemetry Suppression & Certificate Whitelist',
    decision: 'FALSE_POSITIVE',
    policyUpdateAction: 'UPDATE_WHITELIST',
    reviewerName: 'Telemetry Verification Engine v2.4',
    notes: 'Verified cryptographic kernel signature and Apple/Microsoft root certificate authorities. Alert classified as benign background OS telemetry and suppressed from analyst queue.',
    badge: 'Telemetry Whitelist',
    riskThreshold: 'Verified Daemon'
  }
];

export interface ThreatScenarioTemplate {
  id: string;
  title: string;
  category: 'GEN_AI' | 'P2P_TUNNEL' | 'DATA_EXFIL' | 'OS_TELEMETRY' | 'REMOTE_ACCESS';
  description: string;
  protocol: 'TLS' | 'HTTPS' | 'QUIC' | 'UDP' | 'TCP' | 'HTTP' | 'SSH';
  bytesSent: number;
  bytesReceived: number;
  durationSec: number;
  appName: string;
  destDomain: string;
  destIp: string;
  user: string;
  department: string;
  processName: string;
  isBackground: boolean;
  expectedRisk: 'HIGH' | 'CRITICAL' | 'LOW' | 'MED';
}

export const THREAT_SCENARIO_TEMPLATES: ThreatScenarioTemplate[] = [
  {
    id: 'scen-deepseek',
    title: 'GenAI Unsanctioned Code & Data Ingestion',
    category: 'GEN_AI',
    description: 'Outbound REST streaming tokens with high payload entropy to overseas LLM inference cluster.',
    protocol: 'HTTPS',
    bytesSent: 74200000,
    bytesReceived: 1800000,
    durationSec: 320,
    appName: 'DeepSeek-Coder-Client',
    destDomain: 'api.deepseek.com',
    destIp: '104.18.28.14',
    user: 'elena.rostova@acme.corp',
    department: 'Finance',
    processName: 'deepseek-agent.exe',
    isBackground: false,
    expectedRisk: 'HIGH'
  },
  {
    id: 'scen-ngrok',
    title: 'Covert Reverse Ingress Proxy Tunnel',
    category: 'P2P_TUNNEL',
    description: 'Long-lived TCP tunnel on non-standard port bypassing perimeter ingress inspection.',
    protocol: 'TCP',
    bytesSent: 112000000,
    bytesReceived: 4200000,
    durationSec: 2400,
    appName: 'Ngrok-Reverse-Tunnel',
    destDomain: 'tunnel.ngrok-free.app',
    destIp: '3.120.18.44',
    user: 'marcus.chen@acme.corp',
    department: 'Engineering',
    processName: 'ngrok.exe',
    isBackground: false,
    expectedRisk: 'CRITICAL'
  },
  {
    id: 'scen-mega',
    title: 'Bulk Encrypted Cloud Storage Exfiltration',
    category: 'DATA_EXFIL',
    description: 'High-frequency synchronous chunk upload to anonymous offshore mega storage lockers.',
    protocol: 'HTTPS',
    bytesSent: 284000000,
    bytesReceived: 820000,
    durationSec: 1200,
    appName: 'MegaSync-Personal-Locker',
    destDomain: 'g.api.mega.co.nz',
    destIp: '31.216.148.10',
    user: 'sam.torres@acme.corp',
    department: 'Sales',
    processName: 'MEGAsync.exe',
    isBackground: false,
    expectedRisk: 'CRITICAL'
  },
  {
    id: 'scen-apple-apns',
    title: 'Benign Apple APNs & Device Telemetry Heartbeat',
    category: 'OS_TELEMETRY',
    description: 'Legitimate Apple Push Notification Service kernel keep-alive beacon.',
    protocol: 'TLS',
    bytesSent: 12000,
    bytesReceived: 42000,
    durationSec: 60,
    appName: 'Apple-APNs-Push-Daemon',
    destDomain: 'courier.push.apple.com',
    destIp: '17.248.144.20',
    user: 'system.darwin.kernel',
    department: 'IT-Infrastructure',
    processName: 'apsd',
    isBackground: true,
    expectedRisk: 'LOW'
  },
  {
    id: 'scen-tailscale',
    title: 'Peer-to-Peer Mesh Overlay Mesh Network',
    category: 'REMOTE_ACCESS',
    description: 'Encrypted WireGuard overlay tunnel establishing direct point-to-point lateral route.',
    protocol: 'UDP',
    bytesSent: 42000000,
    bytesReceived: 38000000,
    durationSec: 900,
    appName: 'Tailscale-Mesh-Client',
    destDomain: 'controlplane.tailscale.com',
    destIp: '100.100.100.100',
    user: 'dev_ops_eng@acme.corp',
    department: 'Engineering',
    processName: 'tailscaled.exe',
    isBackground: false,
    expectedRisk: 'HIGH'
  }
];
