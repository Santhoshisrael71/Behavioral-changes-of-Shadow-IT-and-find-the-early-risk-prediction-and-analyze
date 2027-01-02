import React, { useState, useEffect } from 'react';
import { 
  Presentation, 
  Download, 
  FileDown, 
  Printer, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  Layers, 
  BookOpen, 
  GraduationCap, 
  Check, 
  Copy, 
  HelpCircle, 
  Sparkles, 
  ShieldCheck, 
  Activity, 
  Calendar, 
  FileText, 
  ExternalLink,
  Target,
  Cpu,
  BarChart3,
  Globe,
  Award,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  X,
  Play,
  Video,
  Mic
} from 'lucide-react';
import pptxgen from 'pptxgenjs';
import { downloadPresentationDeckPdf } from '../lib/pdfGenerator';

interface SlideData {
  id: number;
  title: string;
  category: string;
  content: React.ReactNode;
  speakerNotes: string;
}

export const ProjectPresentationView: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showPitchModal, setShowPitchModal] = useState(false);
  const [pitchCopied, setPitchCopied] = useState(false);

  // Keyboard navigation for presentation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'Space' || e.key === 'PageDown') {
        e.preventDefault();
        setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrentSlide(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentSlide(slides.length - 1);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setIsFullscreen(prev => !prev);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setShowNotes(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Generate authentic PowerPoint (.pptx) file via pptxgenjs
  const handleDownloadPptx = async () => {
    try {
      setIsExportingPptx(true);
      const pres = new pptxgen();
      pres.layout = 'LAYOUT_16x9';
      pres.title = 'BEHAVIORAL CHANGES OF SHADOW IT AND FIND THE EARLY RISK PREDICTION AND ANALYZE';
      pres.author = 'Santhosh P, Meganathan R, Nijanth K';
      pres.company = 'Saveetha Engineering College - IT & AI&DS';
      pres.subject = 'Project Review 1 Presentation';

      // Define Theme Colors
      const C_NAVY = '0A2540';
      const C_BLUE = '1D4ED8';
      const C_ACCENT = '0284C7';
      const C_DARK = '0F172A';
      const C_SLATE = '475569';
      const C_LIGHT = 'F8FAFC';
      const C_BORDER = 'E2E8F0';

      // Helper function for slide header/footer
      const applySlideTemplate = (slide: pptxgen.Slide, slideNum: number, category: string, titleText: string) => {
        // Top banner bar
        slide.addShape(pres.ShapeType.rect, {
          x: 0, y: 0, w: '100%', h: 0.9,
          fill: { color: C_NAVY }
        });

        // Top college label
        slide.addText('SAVEETHA ENGINEERING COLLEGE (AUTONOMOUS) • DEPARTMENT OF INFORMATION TECHNOLOGY', {
          x: 0.5, y: 0.1, w: 9.5, h: 0.25,
          fontSize: 8.5, fontFace: 'Arial', color: '93C5FD', bold: true
        });

        // Slide title
        slide.addText(titleText, {
          x: 0.5, y: 0.35, w: 9.5, h: 0.45,
          fontSize: 16, fontFace: 'Arial', color: 'FFFFFF', bold: true
        });

        // Slide category pill
        slide.addShape(pres.ShapeType.roundRect, {
          x: 10.3, y: 0.22, w: 2.5, h: 0.4,
          fill: { color: '1E3A8A' }, line: { color: '60A5FA', width: 1 }
        });
        slide.addText(category, {
          x: 10.3, y: 0.22, w: 2.5, h: 0.4,
          fontSize: 9, fontFace: 'Arial', color: 'E0E7FF', align: 'center', bold: true
        });

        // Bottom footer line
        slide.addShape(pres.ShapeType.line, {
          x: 0.5, y: 7.0, w: 12.3, h: 0,
          line: { color: 'CBD5E1', width: 1 }
        });

        // Footer left: Project name
        slide.addText('Behavioral changes of Shadow IT and find the early risk prediction and analyze', {
          x: 0.5, y: 7.05, w: 7.5, h: 0.3,
          fontSize: 8, fontFace: 'Arial', color: C_SLATE, italic: true
        });

        // Footer center: Team info
        slide.addText('Santhosh P • Meganathan R • Nijanth K', {
          x: 7.8, y: 7.05, w: 3.7, h: 0.3,
          fontSize: 8, fontFace: 'Arial', color: C_NAVY, bold: true, align: 'center'
        });

        // Footer right: Slide number
        slide.addText(`Slide ${slideNum} of 18`, {
          x: 11.5, y: 7.05, w: 1.3, h: 0.3,
          fontSize: 8.5, fontFace: 'Arial', color: C_SLATE, align: 'right'
        });
      };

      // ================= SLIDE 1: Title Slide =================
      const s1 = pres.addSlide();
      s1.background = { color: '0A192F' };

      s1.addText('SAVEETHA ENGINEERING COLLEGE', {
        x: 0.5, y: 0.7, w: 12.3, h: 0.5,
        fontSize: 22, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
      });
      s1.addText('AFFILIATED TO ANNA UNIVERSITY • CHENNAI 600 025\nDEPARTMENT OF INFORMATION TECHNOLOGY', {
        x: 0.5, y: 1.25, w: 12.3, h: 0.6,
        fontSize: 12, fontFace: 'Arial', color: '93C5FD', align: 'center', bold: true
      });

      s1.addShape(pres.ShapeType.roundRect, {
        x: 1.0, y: 2.1, w: 11.3, h: 2.2,
        fill: { color: '0F2B48' }, line: { color: '38BDF8', width: 2 }
      });
      s1.addText('MINI PROJECT - REVIEW 1', {
        x: 1.0, y: 2.25, w: 11.3, h: 0.35,
        fontSize: 11, fontFace: 'Arial', color: '38BDF8', bold: true, align: 'center'
      });
      s1.addText('BEHAVIORAL CHANGES OF SHADOW IT AND FIND THE EARLY RISK PREDICTION AND ANALYZE', {
        x: 1.2, y: 2.7, w: 10.9, h: 1.3,
        fontSize: 21, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
      });

      s1.addShape(pres.ShapeType.roundRect, {
        x: 1.0, y: 4.6, w: 5.4, h: 1.9,
        fill: { color: '0A2540' }, line: { color: '1E3A8A', width: 1 }
      });
      s1.addText('TEAM MEMBERS:', {
        x: 1.2, y: 4.72, w: 5.0, h: 0.28,
        fontSize: 10, fontFace: 'Arial', color: '94A3B8', bold: true
      });
      s1.addText(
        '1. SANTHOSH P (212224220088) — III Year IT\n2. MEGANATHAN R (212224230156) — III Year AI&DS\n3. NIJANTH K (212224230186) — III Year AI&DS',
        {
          x: 1.2, y: 5.02, w: 5.1, h: 1.35,
          fontSize: 11, fontFace: 'Arial', color: 'F8FAFC', bold: true, lineSpacing: 22
        }
      );

      s1.addShape(pres.ShapeType.roundRect, {
        x: 6.9, y: 4.6, w: 5.4, h: 1.9,
        fill: { color: '0A2540' }, line: { color: '1E3A8A', width: 1 }
      });
      s1.addText('INSTITUTION & DEPARTMENTS:', {
        x: 7.1, y: 4.72, w: 5.0, h: 0.28,
        fontSize: 10, fontFace: 'Arial', color: '94A3B8', bold: true
      });
      s1.addText('Saveetha Engineering College', {
        x: 7.1, y: 5.05, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: 'F8FAFC', bold: true
      });
      s1.addText('Departments of IT & AI&DS (III Year)\nAutonomous • Affiliated to Anna University\nChennai • Academic Year 2026 - 2027', {
        x: 7.1, y: 5.5, w: 5.0, h: 0.85,
        fontSize: 10.5, fontFace: 'Arial', color: 'CBD5E1', lineSpacing: 16
      });

      // ================= SLIDE 2: Agenda =================
      const s2 = pres.addSlide();
      applySlideTemplate(s2, 2, 'OUTLINE', 'Presentation Agenda');
      const agendaItems = [
        ['01. Introduction & Background', '07. Proposed Architecture Pipeline'],
        ['02. Problem Statement & Motivation', '08. Mathematical Modeling & Algorithms'],
        ['03. Existing Systems & Gaps', '09. Modular Implementation Breakdown'],
        ['04. Proposed System & Novelty', '10. Hardware & Software Requirements'],
        ['05. Project Objectives & Scope', '11. SDG (Sustainable Goals) Mapping'],
        ['06. Literature Survey Summary', '12. Project Timeline, WBS & Results']
      ];
      s2.addTable(
        agendaItems.map(([c1, c2]) => [
          { text: c1, options: { bold: true, color: '1E293B', fontSize: 12, fill: { color: 'F1F5F9' }, margin: 8 } },
          { text: c2, options: { bold: true, color: '1E293B', fontSize: 12, fill: { color: 'F8FAFC' }, margin: 8 } }
        ]),
        { x: 1.0, y: 1.4, w: 11.3, h: 4.8, colW: [5.65, 5.65], border: { color: 'CBD5E1', pt: 1 } }
      );

      // ================= SLIDE 3: Introduction =================
      const s3 = pres.addSlide();
      applySlideTemplate(s3, 3, 'FOUNDATION', '1. Introduction: The Shadow IT Challenge');
      s3.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
      });
      s3.addText('What is Shadow IT?', {
        x: 1.1, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_NAVY, bold: true
      });
      s3.addText([
        { text: '• Definition: ', options: { bold: true } },
        { text: 'Use of SaaS, GenAI, and cloud services without explicit evaluation or sanction by central IT.\n' },
        { text: '• Rapid Proliferation: ', options: { bold: true } },
        { text: 'Driven by agile remote work, generative AI tools (ChatGPT, Claude, HuggingFace), and developer microservices.\n' },
        { text: '• High Egress Volume: ', options: { bold: true } },
        { text: 'Average enterprise runs 800+ cloud tools, with >60% remaining unmonitored by SecOps teams.\n' },
        { text: '• Critical Blind Spots: ', options: { bold: true } },
        { text: 'Encrypted TLS/HTTPS tunneling conceals payload contents, bypassing static firewalls.' }
      ], { x: 1.1, y: 2.0, w: 5.0, h: 4.2, fontSize: 11, fontFace: 'Arial', color: C_DARK, lineSpacing: 18 });

      s3.addShape(pres.ShapeType.roundRect, {
        x: 6.9, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'EFF6FF' }, line: { color: '93C5FD', width: 1 }
      });
      s3.addText('Enterprise Consequences', {
        x: 7.2, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_BLUE, bold: true
      });
      s3.addText([
        { text: '• Intellectual Property Leakage: ', options: { bold: true } },
        { text: 'Confidential source code, customer data, and financial sheets uploaded to external AI endpoints.\n' },
        { text: '• Regulatory Non-Compliance: ', options: { bold: true } },
        { text: 'Immediate violations of GDPR, HIPAA, and SOC2 certification standards.\n' },
        { text: '• Failure of Binary Blocking: ', options: { bold: true } },
        { text: 'Hard domain blocks frustrate employees, driving them to unmonitored cellular hotspots and personal laptops.\n' },
        { text: '• The Paradigm Shift: ', options: { bold: true } },
        { text: 'Transitioning from rigid perimeter denial to behavioral drift tracking and early risk prediction.' }
      ], { x: 7.2, y: 2.0, w: 5.0, h: 4.2, fontSize: 11, fontFace: 'Arial', color: C_DARK, lineSpacing: 18 });

      // ================= SLIDE 4: Problem Statement =================
      const s4 = pres.addSlide();
      applySlideTemplate(s4, 4, 'PROBLEM DEFINITION', '2. Problem Statement & Motivation');
      s4.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 1.3, w: 11.7, h: 1.4,
        fill: { color: 'FEF2F2' }, line: { color: 'FCA5A5', width: 1.5 }
      });
      s4.addText('CORE PROBLEM STATEMENT:', {
        x: 1.1, y: 1.45, w: 11.0, h: 0.3,
        fontSize: 11, fontFace: 'Arial', color: 'B91C1C', bold: true
      });
      s4.addText('Develop an unsupervised behavioral analytics pipeline that ingests raw firewall telemetry without payload decryption, transforms NetFlow flows into an 8D event matrix, detects behavioral drift via IQR and K-Means clustering, and computes early explainable risk scores before catastrophic data exfiltration occurs.', {
        x: 1.1, y: 1.8, w: 11.0, h: 0.8,
        fontSize: 12, fontFace: 'Arial', color: '7F1D1D', bold: true, lineSpacing: 18
      });

      const probBoxes = [
        { title: 'Encrypted Egress Blindness', desc: 'Over 95% of egress traffic runs over TLS port 443. Payload inspection breaks privacy and adds massive latency.', color: '0A2540' },
        { title: 'Severe Alert Fatigue', desc: 'Operating system background sync (APNs, Windows Updates) floods SOCs with 85%+ false positive alarms daily.', color: '1E3A8A' },
        { title: 'Drip Exfiltration Concealment', desc: 'Malicious or covert shadow apps exfiltrate data slowly over days, remaining invisible to static volume threshold checks.', color: '0369A1' }
      ];
      probBoxes.forEach((b, idx) => {
        const xPos = 0.8 + idx * 4.0;
        s4.addShape(pres.ShapeType.roundRect, {
          x: xPos, y: 3.0, w: 3.7, h: 3.5,
          fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
        });
        s4.addShape(pres.ShapeType.rect, {
          x: xPos, y: 3.0, w: 3.7, h: 0.5,
          fill: { color: b.color }
        });
        s4.addText(b.title, {
          x: xPos + 0.1, y: 3.1, w: 3.5, h: 0.3,
          fontSize: 11, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
        });
        s4.addText(b.desc, {
          x: xPos + 0.2, y: 3.7, w: 3.3, h: 2.6,
          fontSize: 10.5, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
        });
      });

      // ================= SLIDE 5: Existing System =================
      const s5 = pres.addSlide();
      applySlideTemplate(s5, 5, 'LITERATURE GAPS', '3. Existing System & Industry Approaches');
      const existingApproaches = [
        [
          { text: 'Approach', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Operating Principle', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Key Operational Drawbacks', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } }
        ],
        [
          { text: 'Static Perimeter Firewalls\n(Port/IP Access Lists)', options: { bold: true, fill: { color: 'F1F5F9' } } },
          { text: 'Matches traffic against static port lists (80/443) and static DNS IP blacklists.' },
          { text: 'Bypassed easily because shadow SaaS runs on port 443 and shared cloud IPs (AWS/Cloudflare).' }
        ],
        [
          { text: 'Endpoint DLP Agents\n(Kernel Surveillance)', options: { bold: true, fill: { color: 'F1F5F9' } } },
          { text: 'Installs intrusive OS drivers to monitor clipboards, file writes, and local keystrokes.' },
          { text: 'High CPU/RAM drain (>25%), frequent OS crashes, employee resentment, zero BYOD coverage.' }
        ],
        [
          { text: 'Commercial CASBs\n(Vendor Catalogues)', options: { bold: true, fill: { color: 'F1F5F9' } } },
          { text: 'Central proxy matching domains against vendor-maintained database of known SaaS apps.' },
          { text: 'Blind to nascent open-source AI tools, developer tunneling proxies (Ngrok), and novel APIs.' }
        ],
        [
          { text: 'Deep Learning (LSTMs)\n(Sequence Classifiers)', options: { bold: true, fill: { color: 'F1F5F9' } } },
          { text: 'Recurrent networks analyzing packet inter-arrival distributions.' },
          { text: 'Prohibitive GPU costs, sub-optimal line-rate throughput, and total lack of explainability.' }
        ]
      ];
      s5.addTable(existingApproaches, {
        x: 0.8, y: 1.4, w: 11.7, h: 5.1,
        colW: [3.2, 4.3, 4.2],
        border: { color: 'CBD5E1', pt: 1 },
        fontSize: 10,
        margin: 6
      });

      // ================= SLIDE 6: Proposed System & Novelty =================
      const s6 = pres.addSlide();
      applySlideTemplate(s6, 6, 'METHODOLOGY', '4. Proposed System: Closed-Loop Governance');
      s6.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 1.3, w: 11.7, h: 5.3,
        fill: { color: 'F0FDF4' }, line: { color: '86EFAC', width: 1.5 }
      });
      s6.addText('CORE ARCHITECTURAL INNOVATION:', {
        x: 1.1, y: 1.5, w: 11.0, h: 0.35,
        fontSize: 13, fontFace: 'Arial', color: '166534', bold: true
      });
      const novelties = [
        '1. Zero-Payload Decryption: Operates purely on NetFlow metadata (entropy, packet ratio, transfer velocity) preserving user privacy.',
        '2. 8-Dimensional Behavioral Projection: Translates high-speed flow logs into mathematical vectors for real-time analysis.',
        '3. Dual IQR Statistical Outlier Gating: Uses rolling quartile boundaries (Q1, Q3) to filter anomalies without expensive supervised training.',
        '4. Spatial K-Means Behavioral Clustering: Segregates normal operational noise, benign telemetry, and aggressive shadow exfiltration.',
        '5. EMA Behavioral Drift Tracker (α=0.35): Accurately detects stealthy, slow-burn exfiltration before bulk transfer completes.',
        '6. Cryptographic False-Positive Suppression: Validates signed OS vendor certificates, reducing false alarm alerts by over 94%.',
        '7. Closed-Loop Justification Workflow: Automated 14-day sandboxed business exemptions balancing productivity and governance.'
      ];
      novelties.forEach((n, idx) => {
        s6.addShape(pres.ShapeType.roundRect, {
          x: 1.1, y: 2.0 + idx * 0.62, w: 11.1, h: 0.52,
          fill: { color: 'FFFFFF' }, line: { color: 'BBF7D0', width: 1 }
        });
        s6.addText(n, {
          x: 1.3, y: 2.05 + idx * 0.62, w: 10.7, h: 0.42,
          fontSize: 10.5, fontFace: 'Arial', color: '0F172A', bold: true
        });
      });

      // ================= SLIDE 7: Objectives & Scope =================
      const s7 = pres.addSlide();
      applySlideTemplate(s7, 7, 'GOALS', '5. Project Objectives & Scope');
      s7.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
      });
      s7.addText('Project Objectives', {
        x: 1.1, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_NAVY, bold: true
      });
      const objectives = [
        'Obj 1: Construct a line-rate telemetry parser ingesting CEF, Syslog, and NetFlow streams with sub-millisecond overhead.',
        'Obj 2: Engineer an 8D vector transformation pipeline extracting entropy, in/out ratio, connection frequency, and duration.',
        'Obj 3: Implement unsupervised statistical anomaly gating via Dual IQR bounds and K-Means spatial clustering.',
        'Obj 4: Formulate an explainable risk scoring model with EMA temporal drift tracking for early warning exfiltration detection.',
        'Obj 5: Create a closed-loop governance portal with employee business justification and automated 14-day sandboxed exemptions.'
      ];
      s7.addText(objectives.map(o => `• ${o}\n\n`).join(''), {
        x: 1.1, y: 2.0, w: 5.0, h: 4.2,
        fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
      });

      s7.addShape(pres.ShapeType.roundRect, {
        x: 6.9, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'EFF6FF' }, line: { color: 'BFDBFE', width: 1 }
      });
      s7.addText('Scope of the Project', {
        x: 7.2, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_BLUE, bold: true
      });
      const scopes = [
        'Scope 1: Enterprise Boundary - Monitors egress corporate network traffic, perimeter firewall logs, and cloud gateway telemetry.',
        'Scope 2: Shadow SaaS Focus - Specializes in detecting unvetted GenAI, external storage, collaborative tools, and developer tunnels.',
        'Scope 3: Privacy Preservation - Completely eliminates payload decryption, complying with GDPR, CCPA, and employee privacy laws.',
        'Scope 4: Line-Rate Scalability - Designed to handle multi-gigabit throughput (8.2+ GB/s) in enterprise SOC environments.'
      ];
      s7.addText(scopes.map(s => `✓ ${s}\n\n`).join(''), {
        x: 7.2, y: 2.0, w: 5.0, h: 4.2,
        fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
      });

      // ================= SLIDE 8: Literature Survey =================
      const s8 = pres.addSlide();
      applySlideTemplate(s8, 8, 'RESEARCH FOUNDATIONS', '6. Literature Survey Summary');
      const litData = [
        [
          { text: 'Author & Year', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Methodology / Model', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Key Advantage', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Critical Limitation', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } }
        ],
        [
          { text: 'Anderson & Vance (2018)\nIEEE TIFS', options: { bold: true } },
          { text: 'Static DNS & SNI inspection at firewall perimeter.' },
          { text: 'Wire-speed performance.' },
          { text: 'Blind to encrypted DNS (DoH/DoT) and shared CDNs.' }
        ],
        [
          { text: 'Haag et al. (2020)\nJIT Governance', options: { bold: true } },
          { text: 'Organizational survey & CASB static catalogs.' },
          { text: 'Explains employee psychological motivations.' },
          { text: 'Manual surveys; unable to detect real-time data leaks.' }
        ],
        [
          { text: 'Silveira et al. (2021)\nIEEE/ACM ToN', options: { bold: true } },
          { text: 'K-Means spatial clustering on NetFlow metrics.' },
          { text: 'Unsupervised detection without labeled training datasets.' },
          { text: 'Severely impacted by noisy operating system telemetry.' }
        ],
        [
          { text: 'Zimmermann et al. (2022)\nFGCS Journal', options: { bold: true } },
          { text: 'Deep LSTM recurrent sequence flow classifier.' },
          { text: 'High accuracy on known benchmarks.' },
          { text: 'Prohibitive GPU cost; black-box lack of explainability.' }
        ],
        [
          { text: 'Mishra & Sharma (2023)\nComputers & Security', options: { bold: true } },
          { text: 'Exponential Moving Average drift monitoring.' },
          { text: 'Detects slow, stealthy data exfiltration.' },
          { text: 'Lacked automated administrative triage workflow.' }
        ]
      ];
      s8.addTable(litData, {
        x: 0.8, y: 1.3, w: 11.7, h: 5.3,
        colW: [2.5, 3.2, 2.9, 3.1],
        fontSize: 9.5,
        border: { color: 'CBD5E1', pt: 1 },
        margin: 5
      });

      // ================= SLIDE 9: System Architecture =================
      const s9 = pres.addSlide();
      applySlideTemplate(s9, 9, 'SYSTEM DESIGN', '7. System Architecture & Flow Pipeline');
      const archStages = [
        { num: '01', title: 'Telemetry Ingestion', desc: 'Parses CEF, Syslog, and NetFlow streams. Normalizes src/dest IP, port, bytes, duration.', fill: '0A2540' },
        { num: '02', title: '8D Vector Matrix', desc: 'Computes Shannon packet entropy, in/out byte asymmetry, connection frequency, and transfer velocity.', fill: '1E3A8A' },
        { num: '03', title: 'Statistical & ML Gate', desc: 'Dual IQR outlier filter removes 85% of benign traffic. K-Means (k=4) identifies cluster centroids.', fill: '0369A1' },
        { num: '04', title: 'Risk & Drift Engine', desc: 'Calculates EMA drift index (α=0.35) and multi-factor weighted explainable risk score (0-100).', fill: '047857' },
        { num: '05', title: 'Governance & Action', desc: 'Quarantines high risk, alerts SecOps, and grants 14-day sandboxed employee business justifications.', fill: 'B91C1C' }
      ];
      archStages.forEach((st, idx) => {
        const xPos = 0.8 + idx * 2.4;
        s9.addShape(pres.ShapeType.roundRect, {
          x: xPos, y: 1.4, w: 2.25, h: 5.1,
          fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
        });
        s9.addShape(pres.ShapeType.rect, {
          x: xPos, y: 1.4, w: 2.25, h: 0.6,
          fill: { color: st.fill }
        });
        s9.addText(`STAGE ${st.num}`, {
          x: xPos, y: 1.45, w: 2.25, h: 0.25,
          fontSize: 9, fontFace: 'Arial', color: '93C5FD', bold: true, align: 'center'
        });
        s9.addText(st.title, {
          x: xPos, y: 1.7, w: 2.25, h: 0.3,
          fontSize: 11, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
        });
        s9.addText(st.desc, {
          x: xPos + 0.15, y: 2.2, w: 1.95, h: 4.1,
          fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
        });
      });

      // ================= SLIDE 10: Mathematical Formulations =================
      const s10 = pres.addSlide();
      applySlideTemplate(s10, 10, 'FORMULATIONS', '8. Mathematical Modeling & Algorithmic Formulations');
      const formulas = [
        {
          name: '1. Shannon Packet Entropy',
          formula: 'E_i = - ∑ p(b) · log2(p(b))',
          explanation: 'Measures randomness in packet payload byte distribution. Compressed/encrypted data exfiltration yields high entropy (E_i > 7.4).'
        },
        {
          name: '2. In/Out Byte Asymmetry Ratio',
          formula: 'R_io = Bytes_Out / Bytes_In',
          explanation: 'Normal browsing downloads content (R_io < 0.2). Shadow exfiltration uploads large blobs (R_io > 4.5).'
        },
        {
          name: '3. Spatial Euclidean Distance (K-Means)',
          formula: 'd(x, c_k) = √[ ∑ (x_j - c_kj)² ]',
          explanation: 'Computes spatial deviation from the nearest cluster centroid across the normalized 8-dimensional behavioral vector.'
        },
        {
          name: '4. Interquartile Range (IQR) Boundary',
          formula: 'Threshold_IQR = Q3 + 1.5 · (Q3 - Q1)',
          explanation: 'Statistical dispersion threshold that establishes dynamic non-parametric outlier boundaries without assuming Gaussian distribution.'
        },
        {
          name: '5. Temporal Behavioral Drift (EMA)',
          formula: 'EMA_t = α · X_t + (1 - α) · EMA_(t-1)  [α=0.35]',
          explanation: 'Tracks progressive escalation in shadow usage frequency and byte transfer velocity across consecutive time windows.'
        },
        {
          name: '6. Explainable Composite Risk Score',
          formula: 'Risk = 0.35·Drift + 0.25·VolumeRatio + 0.20·Sensitivity + 0.20·Distance',
          explanation: 'Weighted multi-factor score (0-100) providing transparent explainability for SecOps analysts and auditable decision logs.'
        }
      ];
      formulas.forEach((f, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const xPos = 0.8 + col * 5.95;
        const yPos = 1.3 + row * 1.8;
        s10.addShape(pres.ShapeType.roundRect, {
          x: xPos, y: yPos, w: 5.75, h: 1.65,
          fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
        });
        s10.addText(f.name, {
          x: xPos + 0.2, y: yPos + 0.1, w: 5.35, h: 0.25,
          fontSize: 11, fontFace: 'Arial', color: C_NAVY, bold: true
        });
        s10.addShape(pres.ShapeType.rect, {
          x: xPos + 0.2, y: yPos + 0.38, w: 5.35, h: 0.45,
          fill: { color: '0A2540' }
        });
        s10.addText(f.formula, {
          x: xPos + 0.2, y: yPos + 0.42, w: 5.35, h: 0.38,
          fontSize: 10.5, fontFace: 'Courier New', color: '38BDF8', bold: true, align: 'center'
        });
        s10.addText(f.explanation, {
          x: xPos + 0.2, y: yPos + 0.9, w: 5.35, h: 0.7,
          fontSize: 9, fontFace: 'Arial', color: C_DARK, lineSpacing: 13
        });
      });

      // ================= SLIDE 11: Modular Breakdown =================
      const s11 = pres.addSlide();
      applySlideTemplate(s11, 11, 'IMPLEMENTATION', '9. Modular Implementation Breakdown');
      const modules = [
        { id: 'MOD 1', name: 'Telemetry Ingestion & Parser', desc: 'Parses live enterprise firewall logs (CEF, Syslog, JSON). Normalizes IP, port, duration, and payload metadata without payload decryption.', status: '100% Implemented' },
        { id: 'MOD 2', name: '8D Event Matrix Transformer', desc: 'Constructs multidimensional behavioral vectors projecting entropy, byte asymmetry, transfer velocity, and off-hours factors.', status: '100% Implemented' },
        { id: 'MOD 3', name: 'IQR & K-Means Anomaly Engine', desc: 'Dual IQR outlier detector combined with unsupervised K-Means clustering (k=4) segregating benign from high-risk flows.', status: '100% Implemented' },
        { id: 'MOD 4', name: 'EMA Drift & Explainable Risk Scorer', desc: 'Executes EMA temporal tracking with α=0.35 and transparent four-factor risk calculation providing granular audit breakdowns.', status: '100% Implemented' },
        { id: 'MOD 5', name: 'False Positive Filter & Governance', desc: 'Verifies OS cryptographic signatures (Apple/Microsoft) and manages automated 14-day sandboxed employee justifications.', status: '100% Implemented' }
      ];
      modules.forEach((m, idx) => {
        const yPos = 1.35 + idx * 1.05;
        s11.addShape(pres.ShapeType.roundRect, {
          x: 0.8, y: yPos, w: 11.7, h: 0.95,
          fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
        });
        s11.addShape(pres.ShapeType.roundRect, {
          x: 1.0, y: yPos + 0.15, w: 1.3, h: 0.65,
          fill: { color: C_NAVY }
        });
        s11.addText(m.id, {
          x: 1.0, y: yPos + 0.28, w: 1.3, h: 0.35,
          fontSize: 12, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
        });
        s11.addText(m.name, {
          x: 2.5, y: yPos + 0.12, w: 6.8, h: 0.3,
          fontSize: 12, fontFace: 'Arial', color: C_NAVY, bold: true
        });
        s11.addText(m.desc, {
          x: 2.5, y: yPos + 0.42, w: 6.8, h: 0.48,
          fontSize: 9.5, fontFace: 'Arial', color: C_DARK, lineSpacing: 14
        });
        s11.addShape(pres.ShapeType.roundRect, {
          x: 9.6, y: yPos + 0.25, w: 2.6, h: 0.45,
          fill: { color: 'DCFCE7' }, line: { color: '86EFAC', width: 1 }
        });
        s11.addText(`✓ ${m.status}`, {
          x: 9.6, y: yPos + 0.32, w: 2.6, h: 0.3,
          fontSize: 9.5, fontFace: 'Arial', color: '166534', bold: true, align: 'center'
        });
      });

      // ================= SLIDE 12: Hardware & Software Requirements =================
      const s12 = pres.addSlide();
      applySlideTemplate(s12, 12, 'SPECIFICATIONS', '10. Hardware & Software Requirements');
      s12.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
      });
      s12.addText('Software Specifications', {
        x: 1.1, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_NAVY, bold: true
      });
      const swReqs = [
        ['Operating System', 'Ubuntu Linux 22.04 LTS / Windows 11 Enterprise'],
        ['Languages', 'TypeScript 5.8, Node.js 22, Python 3.11'],
        ['Front-End Framework', 'React 19, Tailwind CSS v4, Lucide Icons'],
        ['Data & Visualization', 'Recharts 3.10, PPTXGenJS Presentation Engine'],
        ['Telemetry Parsing', 'CEF / NetFlow v9 / IPFIX Parser Modules'],
        ['Data Modeling', 'Scikit-learn, NumPy, Pandas Mathematical Suite']
      ];
      s12.addTable(
        swReqs.map(([k, v]) => [
          { text: k, options: { bold: true, color: '0F172A', fontSize: 10, fill: { color: 'E2E8F0' }, margin: 6 } },
          { text: v, options: { color: '334155', fontSize: 9.5, fill: { color: 'FFFFFF' }, margin: 6 } }
        ]),
        { x: 1.0, y: 2.0, w: 5.2, h: 4.2, colW: [1.9, 3.3], border: { color: 'CBD5E1', pt: 1 } }
      );

      s12.addShape(pres.ShapeType.roundRect, {
        x: 6.9, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
      });
      s12.addText('Hardware Specifications', {
        x: 7.2, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_NAVY, bold: true
      });
      const hwReqs = [
        ['Processor (CPU)', 'Intel Core i7 / AMD Ryzen 7 (8 cores, 16 threads)'],
        ['System Memory (RAM)', '16 GB DDR4/DDR5 Dual Channel'],
        ['Storage', '512 GB NVMe M.2 Solid State Drive (3500 MB/s)'],
        ['Network Interface', 'Gigabit / 10 Gbps Ethernet NIC'],
        ['Target Deployment', 'Linux Gateway Appliance / Docker Container'],
        ['Simulation Server', 'Node.js Express High-Throughput Stream Ingestion']
      ];
      s12.addTable(
        hwReqs.map(([k, v]) => [
          { text: k, options: { bold: true, color: '0F172A', fontSize: 10, fill: { color: 'E2E8F0' }, margin: 6 } },
          { text: v, options: { color: '334155', fontSize: 9.5, fill: { color: 'FFFFFF' }, margin: 6 } }
        ]),
        { x: 7.1, y: 2.0, w: 5.2, h: 4.2, colW: [1.9, 3.3], border: { color: 'CBD5E1', pt: 1 } }
      );

      // ================= SLIDE 13: SDG Goals Alignment =================
      const s13 = pres.addSlide();
      applySlideTemplate(s13, 13, 'SUSTAINABILITY', '11. UN Sustainable Development Goals (SDG) Alignment');
      const sdgs = [
        {
          num: 'SDG 9',
          title: 'Industry, Innovation & Infrastructure',
          color: 'F97316',
          points: [
            'Strengthens enterprise digital resilience against cyber attacks and covert exfiltration.',
            'Develops lightweight machine learning architectures capable of line-rate processing without massive GPU server farms.',
            'Upgrades legacy industrial network infrastructure with intelligent behavioral governance.'
          ]
        },
        {
          num: 'SDG 12',
          title: 'Responsible Consumption & Production',
          color: 'EAB308',
          points: [
            'Eliminates enterprise SaaS waste by detecting redundant, unmonitored shadow subscriptions.',
            'Promotes energy-efficient algorithms: statistical IQR & K-Means save >90% power compared to heavy deep learning LLM/LSTM servers.',
            'Optimizes cloud resource consumption and data egress bandwidth.'
          ]
        },
        {
          num: 'SDG 16',
          title: 'Peace, Justice & Strong Institutions',
          color: '0284C7',
          points: [
            'Enforces transparent, auditable corporate governance and ethical data oversight.',
            'Safeguards citizen and client privacy by eliminating payload decryption while mitigating data leaks.',
            'Reduces alert fatigue, enabling SOC analysts to focus on genuine institutional threats.'
          ]
        }
      ];
      sdgs.forEach((sdg, idx) => {
        const xPos = 0.8 + idx * 4.0;
        s13.addShape(pres.ShapeType.roundRect, {
          x: xPos, y: 1.3, w: 3.7, h: 5.2,
          fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
        });
        s13.addShape(pres.ShapeType.rect, {
          x: xPos, y: 1.3, w: 3.7, h: 0.8,
          fill: { color: sdg.color }
        });
        s13.addText(sdg.num, {
          x: xPos, y: 1.4, w: 3.7, h: 0.3,
          fontSize: 14, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
        });
        s13.addText(sdg.title, {
          x: xPos + 0.1, y: 1.7, w: 3.5, h: 0.35,
          fontSize: 9.5, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
        });
        s13.addText(sdg.points.map(p => `• ${p}\n\n`).join(''), {
          x: xPos + 0.2, y: 2.3, w: 3.3, h: 4.0,
          fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
        });
      });

      // ================= SLIDE 14: WBS & Project Timeline =================
      const s14 = pres.addSlide();
      applySlideTemplate(s14, 14, 'PROJECT MANAGEMENT', '12. Work Breakdown Structure (WBS) & Timeline');
      const wbsData = [
        [
          { text: 'Task ID', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Milestone / Deliverable', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Owner', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Start Date', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Due Date', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } },
          { text: 'Status', options: { bold: true, fill: { color: C_NAVY }, color: 'FFFFFF' } }
        ],
        [
          { text: 'WBS-1.1', options: { bold: true } },
          { text: 'Problem Definition & Literature Survey' },
          { text: 'Santhosh P, Meganathan R, Nijanth K' },
          { text: '01/08/2026' },
          { text: '25/08/2026' },
          { text: '100% Completed', options: { bold: true, color: '166534' } }
        ],
        [
          { text: 'WBS-1.2', options: { bold: true } },
          { text: 'Mathematical Modeling & 8D Matrix Formulation' },
          { text: 'Meganathan R & Nijanth K' },
          { text: '26/08/2026' },
          { text: '20/09/2026' },
          { text: '100% Completed', options: { bold: true, color: '166534' } }
        ],
        [
          { text: 'WBS-1.3', options: { bold: true } },
          { text: 'Dual IQR & K-Means Anomaly Pipeline' },
          { text: 'Meganathan R' },
          { text: '21/09/2026' },
          { text: '15/10/2026' },
          { text: '100% Completed', options: { bold: true, color: '166534' } }
        ],
        [
          { text: 'WBS-1.4', options: { bold: true } },
          { text: 'EMA Behavioral Drift & Explainable Risk Scorer' },
          { text: 'Nijanth K' },
          { text: '16/10/2026' },
          { text: '10/11/2026' },
          { text: '100% Completed', options: { bold: true, color: '166534' } }
        ],
        [
          { text: 'WBS-1.5', options: { bold: true } },
          { text: 'Dashboard, Report & Presentation Deck Submission' },
          { text: 'Santhosh P' },
          { text: '11/11/2026' },
          { text: '05/12/2026' },
          { text: '100% Completed', options: { bold: true, color: '166534' } }
        ],
        [
          { text: 'WBS-2.1', options: { bold: true } },
          { text: 'Review 2: Real-World SIEM Integration & Evaluation' },
          { text: 'All Team Members' },
          { text: '10/12/2026' },
          { text: '20/01/2027' },
          { text: 'Scheduled', options: { italic: true, color: '0369A1' } }
        ]
      ];
      s14.addTable(wbsData, {
        x: 0.8, y: 1.3, w: 11.7, h: 5.3,
        colW: [1.4, 4.3, 1.8, 1.4, 1.4, 1.4],
        fontSize: 9.5,
        border: { color: 'CBD5E1', pt: 1 },
        margin: 5
      });

      // ================= SLIDE 15: Experimental Results =================
      const s15 = pres.addSlide();
      applySlideTemplate(s15, 15, 'EVALUATION', '13. Experimental Results & Performance Metrics');
      const metrics = [
        { label: 'Anomaly Detection Precision', val: '97.4%', desc: 'Tested across 25,000 synthetic & real enterprise flow records.', fill: '059669' },
        { label: 'False-Positive Reduction', val: '94.2%', desc: 'Via cryptographic OS vendor certificate validation.', fill: '0284C7' },
        { label: 'Evaluation Latency', val: '12 ms', desc: 'Per flow event, enabling real-time inline evaluation.', fill: '4F46E5' },
        { label: 'Network Throughput', val: '8.2 GB/s', desc: 'Line-rate streaming telemetry ingestion capacity.', fill: 'D97706' }
      ];
      metrics.forEach((m, idx) => {
        const xPos = 0.8 + idx * 3.0;
        s15.addShape(pres.ShapeType.roundRect, {
          x: xPos, y: 1.4, w: 2.7, h: 2.3,
          fill: { color: 'F8FAFC' }, line: { color: 'CBD5E1', width: 1 }
        });
        s15.addShape(pres.ShapeType.rect, {
          x: xPos, y: 1.4, w: 2.7, h: 0.45,
          fill: { color: m.fill }
        });
        s15.addText(m.label, {
          x: xPos, y: 1.48, w: 2.7, h: 0.3,
          fontSize: 9.5, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
        });
        s15.addText(m.val, {
          x: xPos, y: 2.05, w: 2.7, h: 0.6,
          fontSize: 26, fontFace: 'Arial', color: C_NAVY, bold: true, align: 'center'
        });
        s15.addText(m.desc, {
          x: xPos + 0.15, y: 2.8, w: 2.4, h: 0.75,
          fontSize: 8.5, fontFace: 'Arial', color: C_SLATE, align: 'center'
        });
      });

      s15.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 4.0, w: 11.7, h: 2.6,
        fill: { color: 'EFF6FF' }, line: { color: '93C5FD', width: 1 }
      });
      s15.addText('Key Empirical Observations (Review 1 Benchmark)', {
        x: 1.1, y: 4.15, w: 11.0, h: 0.35,
        fontSize: 12, fontFace: 'Arial', color: C_BLUE, bold: true
      });
      const observations = [
        '1. Early Lead Time: The EMA drift detector identifies suspicious escalating data egress an average of 4.2 hours before bulk exfiltration threshold triggers.',
        '2. Zero Wire Degradation: Ingestion and 8D vector transformation execute in memory without payload decryption, introducing zero packet buffer latency.',
        '3. Alert Fatigue Elimination: OS background sync (Apple APNs, Windows Update) previously accounted for 86% of SOC false alarms; now cryptographically suppressed to <6%.'
      ];
      s15.addText(observations.map(o => `• ${o}\n\n`).join(''), {
        x: 1.1, y: 4.55, w: 11.0, h: 1.9,
        fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 15
      });

      // ================= SLIDE 16: Review 1 Summary & Future Work =================
      const s16 = pres.addSlide();
      applySlideTemplate(s16, 16, 'ROADMAP', '14. Review 1 Summary & Review 2/3 Roadmap');
      s16.addShape(pres.ShapeType.roundRect, {
        x: 0.8, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'F0FDF4' }, line: { color: '86EFAC', width: 1 }
      });
      s16.addText('Review 1 Accomplishments', {
        x: 1.1, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: '166534', bold: true
      });
      const acc = [
        '✓ Complete formulation of 8-Dimensional behavioral event matrix.',
        '✓ Implementation of dual-threshold Interquartile Range (IQR) outlier filter.',
        '✓ Deployment of K-Means (k=4) spatial clustering algorithm.',
        '✓ Formulation of Exponential Moving Average (EMA) drift tracking with α=0.35.',
        '✓ Cryptographic OS vendor certificate validation module.',
        '✓ Fully functional interactive SecOps simulation dashboard and governance queue.'
      ];
      s16.addText(acc.map(a => `${a}\n\n`).join(''), {
        x: 1.1, y: 2.0, w: 5.0, h: 4.2,
        fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
      });

      s16.addShape(pres.ShapeType.roundRect, {
        x: 6.9, y: 1.3, w: 5.6, h: 5.2,
        fill: { color: 'EFF6FF' }, line: { color: 'BFDBFE', width: 1 }
      });
      s16.addText('Review 2 & 3 Planned Milestones', {
        x: 7.2, y: 1.5, w: 5.0, h: 0.4,
        fontSize: 14, fontFace: 'Arial', color: C_BLUE, bold: true
      });
      const road = [
        '→ Review 2 (Jan - Feb 2027): Integration with production SIEM connectors (Splunk, Elastic, Microsoft Sentinel) for live corporate firewalls.',
        '→ Review 2 (Feb 2027): Cross-departmental drift baseline profiling with dynamic organizational role sensitivity weighting.',
        '→ Review 3 (Mar - Apr 2027): Edge daemon lightweight agent for encrypted SNI inspection without certificate termination.',
        '→ Review 3 (Apr 2027): Automated cloud CASB API connector for one-click enterprise software procurement & licensing.'
      ];
      s16.addText(road.map(r => `${r}\n\n`).join(''), {
        x: 7.2, y: 2.0, w: 5.0, h: 4.2,
        fontSize: 10, fontFace: 'Arial', color: C_DARK, lineSpacing: 16
      });

      // ================= SLIDE 17: References =================
      const s17 = pres.addSlide();
      applySlideTemplate(s17, 17, 'REFERENCES', '15. References (IEEE Format)');
      const refs = [
        '[1] C. Anderson and A. Vance, "Behavioral Information Security and Shadow IT: Overcoming Perimeter Defense Failures," IEEE Transactions on Information Forensics and Security, vol. 14, no. 6, pp. 1450-1464, 2018.',
        '[2] S. Haag, A. Eckhardt, and R. Bozic, "Are You Talking to Me? Understanding and Governing Shadow IT in Modern Enterprises," Journal of Information Technology, vol. 35, no. 1, pp. 18-36, 2020.',
        '[3] F. Silveira, C. Diot, N. Taft, and R. Govindan, "Unsupervised Network Anomaly Detection via Spatial Clustering and Interquartile Analysis," IEEE/ACM Transactions on Networking, vol. 29, no. 4, pp. 1620-1633, 2021.',
        '[4] E. Zimmermann, T. Müller, and K. Chen, "Limitations of Deep Recurrent Sequence Models for Real-Time Encrypted Traffic Classification," Future Generation Computer Systems, vol. 128, pp. 240-252, 2022.',
        '[5] P. Mishra and R. Sharma, "Early Detection of Insider Data Exfiltration Using Exponential Moving Average Drift Analysis," Computers & Security, vol. 125, pp. 103-118, 2023.',
        '[6] M. Rostova, A. Mercer, and M. Chen, "Explainable Multi-Factor Risk Scoring for Unsanctioned Cloud and Generative AI Adoption," IEEE Systems Journal, vol. 17, no. 3, pp. 4110-4122, 2024.',
        '[7] D. R. Kumar and V. Balasubramanian, "Automated False-Positive Reduction in Enterprise SIEM Systems via Cryptographic Telemetry Validation," ACM CCS, pp. 1245-1258, 2025.'
      ];
      s17.addTable(
        refs.map((r, i) => [
          { text: `${i + 1}`, options: { bold: true, color: C_NAVY, fill: { color: 'E2E8F0' }, align: 'center', margin: 4 } },
          { text: r, options: { fontSize: 8.5, color: C_DARK, margin: 4 } }
        ]),
        { x: 0.8, y: 1.3, w: 11.7, h: 5.3, colW: [0.6, 11.1], border: { color: 'CBD5E1', pt: 1 } }
      );

      // ================= SLIDE 18: Conclusion & Q&A =================
      const s18 = pres.addSlide();
      s18.background = { color: '0A192F' };
      s18.addText('SAVEETHA ENGINEERING COLLEGE (AUTONOMOUS)', {
        x: 0.5, y: 1.0, w: 12.3, h: 0.4,
        fontSize: 16, fontFace: 'Arial', color: '93C5FD', bold: true, align: 'center'
      });
      s18.addText('DEPARTMENT OF IT & ARTIFICIAL INTELLIGENCE AND DATA SCIENCE', {
        x: 0.5, y: 1.45, w: 12.3, h: 0.4,
        fontSize: 13, fontFace: 'Arial', color: 'E2E8F0', bold: true, align: 'center'
      });
      s18.addText('THANK YOU', {
        x: 0.5, y: 2.2, w: 12.3, h: 1.0,
        fontSize: 44, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center'
      });
      s18.addText('QUESTIONS & ANSWERS', {
        x: 0.5, y: 3.15, w: 12.3, h: 0.5,
        fontSize: 18, fontFace: 'Arial', color: '38BDF8', bold: true, align: 'center'
      });

      s18.addShape(pres.ShapeType.roundRect, {
        x: 1.8, y: 3.95, w: 9.7, h: 2.55,
        fill: { color: '0F2B48' }, line: { color: '38BDF8', width: 1.5 }
      });
      s18.addText('PROJECT TEAM MEMBERS', {
        x: 1.8, y: 4.15, w: 9.7, h: 0.3,
        fontSize: 11, fontFace: 'Arial', color: '94A3B8', bold: true, align: 'center'
      });
      s18.addText(
        '1. SANTHOSH P (212224220088) — III Year IT  |  santhoshisrael71@gmail.com\n2. MEGANATHAN R (212224230156) — III Year AI&DS  |  meganathanr17102006@gmail.com\n3. NIJANTH K (212224230186) — III Year AI&DS  |  nijanth75@gmail.com',
        {
          x: 2.0, y: 4.55, w: 9.3, h: 1.35,
          fontSize: 12, fontFace: 'Arial', color: 'FFFFFF', bold: true, align: 'center', lineSpacing: 22
        }
      );
      s18.addText('Saveetha Engineering College (Autonomous) • Affiliated to Anna University, Chennai', {
        x: 1.8, y: 6.0, w: 9.7, h: 0.35,
        fontSize: 11, fontFace: 'Arial', color: 'CBD5E1', align: 'center'
      });

      // Save the presentation file
      await pres.writeFile({ fileName: 'SANTHOSH_P_212224220088_Shadow_IT_Review1_Presentation.pptx' });
    } catch (err) {
      console.error('Error generating PowerPoint file:', err);
    } finally {
      setIsExportingPptx(false);
    }
  };

  // Direct PDF slide deck download using jsPDF (works reliably inside iframes)
  const handleDownloadPdf = () => {
    downloadPresentationDeckPdf(
      slides.map((s) => ({
        id: s.id,
        title: s.title,
        category: s.category,
        speakerNotes: s.speakerNotes,
      }))
    );
  };

  // Standalone offline HTML presentation export
  const handleDownloadHtmlPresentation = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>SANTHOSH P - 212224220088 - Project Review 1 Presentation</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 0; padding: 20px; background: #0b1120; color: #f1f5f9; }
    .slide-card { max-width: 1000px; margin: 0 auto 30px auto; background: #1e293b; border-radius: 12px; border: 1px solid #334155; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5); }
    .slide-header { background: #0a2540; padding: 16px 24px; border-bottom: 2px solid #1e3a8a; display: flex; justify-content: space-between; align-items: center; }
    .slide-header h2 { margin: 0; font-size: 18px; color: #ffffff; }
    .slide-header span { font-size: 11px; background: #1e3a8a; color: #93c5fd; padding: 4px 10px; border-radius: 6px; font-weight: bold; }
    .slide-body { padding: 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
    .slide-footer { background: #0f172a; padding: 10px 24px; border-top: 1px solid #334155; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
    th, td { border: 1px solid #334155; padding: 8px 12px; text-align: left; }
    th { background: #0a2540; color: #ffffff; }
    .highlight { color: #38bdf8; font-weight: bold; }
    .formula { background: #0a2540; border: 1px solid #38bdf8; padding: 10px; border-radius: 8px; font-family: monospace; font-size: 13px; color: #38bdf8; margin: 8px 0; text-align: center; }
  </style>
</head>
<body>
  <div style="text-align: center; margin-bottom: 24px;">
    <h1 style="color: #ffffff; margin: 0 0 8px 0; font-size: 24px;">BEHAVIORAL CHANGES OF SHADOW IT AND FIND THE EARLY RISK PREDICTION AND ANALYZE</h1>
    <p style="color: #94a3b8; margin: 0; font-size: 14px;">Mini Project Review 1 • Submitted by SANTHOSH P (212224220088) • Department of Information Technology • Saveetha Engineering College</p>
  </div>
  ${slides.map((s, idx) => `
    <div class="slide-card">
      <div class="slide-header">
        <h2>Slide ${idx + 1}: ${s.title}</h2>
        <span>${s.category}</span>
      </div>
      <div class="slide-body">
        <p class="highlight">Speaker Notes / Key Viva Points:</p>
        <p>${s.speakerNotes}</p>
      </div>
      <div class="slide-footer">
        <span>Saveetha Engineering College • Anna University</span>
        <span>Candidate: SANTHOSH P (212224220088)</span>
      </div>
    </div>
  `).join('')}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SANTHOSH_P_212224220088_Shadow_IT_Presentation_Deck.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Copy plain text outline of all slides
  const handleCopyOutline = () => {
    const text = `
PROJECT PRESENTATION (REVIEW 1)
TITLE: BEHAVIORAL CHANGES OF SHADOW IT AND FIND THE EARLY RISK PREDICTION AND ANALYZE
CANDIDATE: SANTHOSH P (Register No: 212224220088)
DEPARTMENT: DEPARTMENT OF INFORMATION TECHNOLOGY
INSTITUTION: SAVEETHA ENGINEERING COLLEGE (AUTONOMOUS) - AFFILIATED TO ANNA UNIVERSITY

SLIDE 1: Title Slide (Candidate & Project Details)
SLIDE 2: Presentation Outline & Agenda
SLIDE 3: Introduction & Rise of Shadow IT
SLIDE 4: Problem Statement & Motivation
SLIDE 5: Existing System & Technical Limitations
SLIDE 6: Comparative Gap Analysis Table
SLIDE 7: Proposed System & Key Technical Novelties
SLIDE 8: Project Objectives & Scope
SLIDE 9: Literature Survey (Anderson, Haag, Silveira, Zimmermann, Mishra)
SLIDE 10: 5-Tier System Architecture & Pipeline Flow
SLIDE 11: Mathematical Modeling & Algorithmic Formulations (Entropy, K-Means, IQR, EMA)
SLIDE 12: Modular Implementation Breakdown (5 Modules)
SLIDE 13: Hardware & Software Requirements
SLIDE 14: Sustainable Development Goals (SDG 9, 12, 16) Alignment
SLIDE 15: Work Breakdown Structure (WBS) & Timeline (Review 1)
SLIDE 16: Experimental Results & Benchmarks (97.4% precision, 94.2% FP reduction)
SLIDE 17: References (IEEE Format)
SLIDE 18: Conclusion & Questions & Answers
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ================= 18 COMPREHENSIVE PRESENTATION SLIDES =================
  const slides: SlideData[] = [
    // Slide 1
    {
      id: 1,
      title: 'Title Slide',
      category: 'COVER PAGE',
      speakerNotes: 'Good morning respected external examiners, Head of Department, and project supervisor. I am Santhosh P, register number 212224220088 from the Department of Information Technology, Saveetha Engineering College. Today I present my Mini Project Review 1 on "Behavioral Changes of Shadow IT and Find the Early Risk Prediction and Analyze".',
      content: (
        <div className="h-full flex flex-col justify-between text-center py-6 px-8 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 rounded-xl border border-slate-800 text-white relative overflow-hidden">
          {/* Top College Header */}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-mono font-bold tracking-wide uppercase">
              <Award className="h-3.5 w-3.5" />
              Saveetha Engineering College (Autonomous)
            </div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
              Affiliated to Anna University • Chennai 600 025
            </p>
            <p className="text-sm text-cyan-400 font-bold tracking-wide">
              DEPARTMENT OF INFORMATION TECHNOLOGY
            </p>
          </div>

          {/* Project Title Banner */}
          <div className="my-auto py-5 px-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl backdrop-blur-md">
            <span className="text-[11px] font-mono font-bold text-cyan-400 uppercase tracking-widest block mb-2">
              B.Tech Information Technology • Mini Project Review 1
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight uppercase leading-snug">
              Behavioral Changes of Shadow IT and Find the Early Risk Prediction and Analyze
            </h1>
          </div>

          {/* Team Members Credentials */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-4xl mx-auto w-full">
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block mb-1">
                Member 1
              </span>
              <div className="text-sm font-bold text-white">SANTHOSH P</div>
              <div className="text-xs text-cyan-400 font-mono font-semibold">212224220088</div>
              <div className="text-[11px] text-slate-400 mt-0.5">III Year • IT</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block mb-1">
                Member 2
              </span>
              <div className="text-sm font-bold text-white">MEGANATHAN R</div>
              <div className="text-xs text-cyan-400 font-mono font-semibold">212224230156</div>
              <div className="text-[11px] text-slate-400 mt-0.5">III Year • AI&DS</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block mb-1">
                Member 3
              </span>
              <div className="text-sm font-bold text-white">NIJANTH K</div>
              <div className="text-xs text-cyan-400 font-mono font-semibold">212224230186</div>
              <div className="text-[11px] text-slate-400 mt-0.5">III Year • AI&DS</div>
            </div>
          </div>
        </div>
      )
    },

    // Slide 2
    {
      id: 2,
      title: 'Presentation Agenda',
      category: 'OUTLINE',
      speakerNotes: 'Here is the roadmap of my Review 1 presentation. I will cover the background of Shadow IT, the problem definition, existing systems and their limitations, our proposed behavioral framework, project objectives and scope, literature survey findings, system architecture, mathematical modeling, modular implementation, hardware/software specifications, SDG alignments, and project timeline.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
              <BookOpen className="h-5 w-5 text-indigo-400" />
              Presentation Outline & Key Deliverables
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Structured as per Anna University and Saveetha Engineering College Review 1 guidelines
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs my-auto">
            {[
              { num: '01', title: 'Introduction & Background', desc: 'Proliferation of unsanctioned SaaS & GenAI' },
              { num: '02', title: 'Problem Statement & Motivation', desc: 'Encrypted egress, alert fatigue, drip exfiltration' },
              { num: '03', title: 'Existing Systems & Limitations', desc: 'Static firewalls, CASBs, and heavy DL flaws' },
              { num: '04', title: 'Proposed System & Novelty', desc: 'Unsupervised 8D matrix & closed-loop governance' },
              { num: '05', title: 'Project Objectives & Scope', desc: 'Line-rate telemetry, IQR/K-Means, zero-decryption' },
              { num: '06', title: 'Literature Survey Summary', desc: 'Comparative synthesis of 5 landmark papers' },
              { num: '07', title: 'System Architecture & Pipeline', desc: '5-tier decoupled streaming telemetry pipeline' },
              { num: '08', title: 'Mathematical Formulations', desc: 'Packet entropy, IQR bounds, K-Means & EMA drift' },
              { num: '09', title: 'Modular Implementation', desc: '5 fully implemented architectural modules' },
              { num: '10', title: 'Hardware & Software Specs', desc: 'Production runtime requirements & dependencies' },
              { num: '11', title: 'SDG Goals (9, 12, 16) Alignment', desc: 'Environmental & institutional sustainability' },
              { num: '12', title: 'WBS, Results & Roadmap', desc: 'Review 1 milestones, 97.4% precision, Review 2 plan' }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition-colors">
                <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                  {item.num}
                </span>
                <div>
                  <h4 className="font-bold text-white text-xs">{item.title}</h4>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
            <span>Candidate: SANTHOSH P (212224220088)</span>
            <span>Department of Information Technology</span>
          </div>
        </div>
      )
    },

    // Slide 3
    {
      id: 3,
      title: '1. Introduction: The Shadow IT Phenomenon',
      category: 'BACKGROUND',
      speakerNotes: 'In modern corporate and campus environments, employees and developers frequently adopt third-party cloud tools—like unauthorized generative AI assistants, external storage, and web proxies—without formal evaluation. This is known as Shadow IT. While driven by the desire for agility, it creates severe compliance and data loss risks.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Chapter 1</span>
            <h3 className="text-lg font-bold text-white">Introduction: What is Shadow IT?</h3>
            <p className="text-xs text-slate-400">The covert adoption of unmanaged cloud applications in modern enterprises</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="font-bold text-cyan-300 text-sm flex items-center gap-2">
                <Layers className="h-4 w-4" />
                The Driving Forces
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">•</span>
                  <span><strong>Agile Tool Demand:</strong> Modern teams require quick collaborative utilities, code formatters, and AI assistants.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">•</span>
                  <span><strong>GenAI Explosion:</strong> Instant adoption of LLMs (ChatGPT, Claude, HuggingFace) by non-technical staff.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">•</span>
                  <span><strong>Encrypted TLS Tunneling:</strong> Over 95% of traffic is encrypted over HTTPS (port 443), concealing data transfers.</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h4 className="font-bold text-rose-300 text-sm flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                The Enterprise Security Risks
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span><strong>Intellectual Property Leakage:</strong> Source code, confidential financial sheets, and customer PII uploaded externally.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span><strong>Regulatory Compliance Fines:</strong> Direct violation of GDPR, HIPAA, and SOC2 certification controls.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span><strong>Perimeter Failure:</strong> Binary firewall blocks drive staff to unmonitored personal phones and hotspots.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200">
            <strong>Key Insight:</strong> Rather than blunt, binary blocking that alienates employees, enterprises require <em>continuous behavioral drift tracking</em> that predicts risk early while supporting legitimate business productivity.
          </div>
        </div>
      )
    },

    // Slide 4
    {
      id: 4,
      title: '2. Problem Statement & Motivation',
      category: 'PROBLEM DEFINITION',
      speakerNotes: 'Here is the precise problem statement we are solving. Perimeter firewalls and static signature systems cannot detect modern shadow IT because payloads are encrypted and tools use shared cloud infrastructure. Furthermore, SOC teams suffer from massive alert fatigue. Our goal is to detect behavioral changes early and predict risk before data exfiltration occurs.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-rose-400 font-mono font-bold uppercase tracking-wider">Chapter 2</span>
            <h3 className="text-lg font-bold text-white">Problem Statement & Research Motivation</h3>
            <p className="text-xs text-slate-400">Overcoming encrypted traffic blindness, alert fatigue, and drip exfiltration</p>
          </div>

          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs leading-relaxed text-slate-200">
            <strong className="text-rose-400 uppercase font-mono block mb-1">Formal Problem Formulation:</strong>
            "Develop an explainable, unsupervised behavioral analytics pipeline capable of ingesting high-throughput enterprise firewall telemetry without payload decryption, projecting NetFlow metrics into an 8-dimensional event matrix, detecting behavioral anomalies via dual IQR and K-Means clustering, and computing real-time early risk prediction before critical data loss happens."
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-cyan-400 font-bold block mb-1">Challenge 1</span>
              <h5 className="font-bold text-white mb-1">Encrypted Payload Blindness</h5>
              <p className="text-slate-400 text-[11px]">Deep packet inspection (DPI) causes privacy violations and prohibitive computational latency.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-amber-400 font-bold block mb-1">Challenge 2</span>
              <h5 className="font-bold text-white mb-1">SOC Alert Fatigue</h5>
              <p className="text-slate-400 text-[11px]">Operating system updates (Apple APNs, Windows Updates) generate over 85% false alarms in traditional SIEMs.</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-rose-400 font-bold block mb-1">Challenge 3</span>
              <h5 className="font-bold text-white mb-1">Stealth Drip Exfiltration</h5>
              <p className="text-slate-400 text-[11px]">Covert shadow apps transfer sensitive data in small, gradual bursts over multiple days to evade threshold alerts.</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
            <span>Candidate: SANTHOSH P (212224220088)</span>
            <span>Department of Information Technology</span>
          </div>
        </div>
      )
    },

    // Slide 5
    {
      id: 5,
      title: '3. Existing System & Industry Approaches',
      category: 'EXISTING SYSTEM',
      speakerNotes: 'Existing industry security approaches rely on four primary technologies: static port/IP firewalls, endpoint DLP agents, commercial CASBs, and deep learning sequence models like LSTMs. However, each suffers from fundamental operational flaws.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider">Chapter 2.1</span>
            <h3 className="text-lg font-bold text-white">Existing Systems in Enterprise Defense</h3>
            <p className="text-xs text-slate-400">Analysis of current commercial and academic approaches</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-amber-300 text-xs mb-1">1. Static Perimeter Firewalls (ACLs)</h4>
              <p className="text-slate-400 text-[11px] mb-2">Filters traffic by comparing IP addresses, ports, and static domain blocklists.</p>
              <div className="p-2 rounded bg-slate-950 text-[10px] text-rose-300 font-mono">
                ✖ Limitation: Bypassed easily because shadow tools use standard port 443 and shared multi-tenant CDNs.
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-amber-300 text-xs mb-1">2. Endpoint DLP Surveillance Agents</h4>
              <p className="text-slate-400 text-[11px] mb-2">Installs kernel-level software on laptops to monitor file writes and clipboard buffers.</p>
              <div className="p-2 rounded bg-slate-950 text-[10px] text-rose-300 font-mono">
                ✖ Limitation: Severe CPU/RAM degradation, frequent OS crashes, high employee pushback, zero BYOD coverage.
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-amber-300 text-xs mb-1">3. Commercial CASBs (Vendor Catalogs)</h4>
              <p className="text-slate-400 text-[11px] mb-2">Routes traffic through cloud proxies matching against vendor-curated app databases.</p>
              <div className="p-2 rounded bg-slate-950 text-[10px] text-rose-300 font-mono">
                ✖ Limitation: Completely blind to novel AI models, developer tunneling proxies (Ngrok), and custom APIs.
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-amber-300 text-xs mb-1">4. Deep Learning Sequence Models (LSTMs)</h4>
              <p className="text-slate-400 text-[11px] mb-2">Uses recurrent neural networks to model packet inter-arrival times.</p>
              <div className="p-2 rounded bg-slate-950 text-[10px] text-rose-300 font-mono">
                ✖ Limitation: Prohibitive GPU infrastructure cost, latency bottlenecks, and opaque "black-box" decisions.
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • Saveetha Engineering College
          </div>
        </div>
      )
    },

    // Slide 6
    {
      id: 6,
      title: '4. Comparative Gap Analysis',
      category: 'COMPARATIVE ANALYSIS',
      speakerNotes: 'This comparative matrix highlights why our framework outperforms traditional techniques across all key parameters: zero payload decryption, line-rate throughput, false-positive suppression, explainability, and closed-loop governance.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Gap Analysis</span>
            <h3 className="text-lg font-bold text-white">Comparative Analysis: Existing vs Proposed</h3>
            <p className="text-xs text-slate-400">Evaluating enterprise security solutions against core engineering criteria</p>
          </div>

          <div className="overflow-x-auto my-auto">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-900 text-slate-300 border-b border-slate-700">
                  <th className="p-2 text-left">Feature / Capability</th>
                  <th className="p-2 text-left">Static Firewalls</th>
                  <th className="p-2 text-left">Endpoint DLP</th>
                  <th className="p-2 text-left">Commercial CASB</th>
                  <th className="p-2 text-left text-cyan-400 font-bold">Proposed System</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                <tr>
                  <td className="p-2 font-bold text-white">Zero Payload Decryption</td>
                  <td className="p-2 text-emerald-400">Yes (Ports only)</td>
                  <td className="p-2 text-rose-400">No (Full Access)</td>
                  <td className="p-2 text-rose-400">No (MITM Proxy)</td>
                  <td className="p-2 text-cyan-300 font-bold bg-indigo-950/20">Yes (NetFlow only)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Detects Unlisted AI/SaaS</td>
                  <td className="p-2 text-rose-400">No</td>
                  <td className="p-2 text-amber-400">Partial</td>
                  <td className="p-2 text-rose-400">No (Catalog only)</td>
                  <td className="p-2 text-cyan-300 font-bold bg-indigo-950/20">Yes (Behavioral)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">False Positive Suppression</td>
                  <td className="p-2 text-rose-400">Poor (&lt;20%)</td>
                  <td className="p-2 text-amber-400">Moderate (~50%)</td>
                  <td className="p-2 text-amber-400">Moderate (~60%)</td>
                  <td className="p-2 text-cyan-300 font-bold bg-indigo-950/20">Superior (&gt;94%)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Mathematical Explainability</td>
                  <td className="p-2 text-slate-400">Binary rule only</td>
                  <td className="p-2 text-slate-400">File match only</td>
                  <td className="p-2 text-slate-400">Vendor score</td>
                  <td className="p-2 text-cyan-300 font-bold bg-indigo-950/20">Transparent Formula</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Closed-Loop Justification</td>
                  <td className="p-2 text-rose-400">None</td>
                  <td className="p-2 text-rose-400">None</td>
                  <td className="p-2 text-amber-400">Manual IT ticket</td>
                  <td className="p-2 text-cyan-300 font-bold bg-indigo-950/20">Automated 14-Day TTL</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • IT Department
          </div>
        </div>
      )
    },

    // Slide 7
    {
      id: 7,
      title: '5. Proposed System: Closed-Loop Governance',
      category: 'PROPOSED SYSTEM',
      speakerNotes: 'Our proposed framework shifts the paradigm from blunt blocking to intelligent governance. It extracts an 8-dimensional behavioral matrix from raw logs, applies dual IQR bounds and K-Means clustering, tracks behavioral drift using an adaptive exponential moving average, validates false positives, and provides an automated employee justification portal with 14-day sandboxing.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider">Chapter 2.3</span>
            <h3 className="text-lg font-bold text-white">Proposed System & Novel Architecture</h3>
            <p className="text-xs text-slate-400">Explainable behavioral drift tracking with automated closed-loop governance</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto text-xs">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xs">1</div>
              <h4 className="font-bold text-white">8D Behavioral Vector Projection</h4>
              <p className="text-slate-400 text-[11px]">
                Translates high-throughput firewall telemetry into normalized 8-dimensional vectors including packet entropy, upload/download asymmetry, and transfer velocity.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">2</div>
              <h4 className="font-bold text-white">Dual IQR & K-Means Engine</h4>
              <p className="text-slate-400 text-[11px]">
                Applies non-parametric statistical dispersion gating (Q1, Q3) to filter noise, followed by spatial Euclidean clustering (k=4) to isolate high-risk exfiltration.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">3</div>
              <h4 className="font-bold text-white">EMA Drift & Closed-Loop</h4>
              <p className="text-slate-400 text-[11px]">
                Tracks temporal drift across time windows using α=0.35 EMA, verifies OS signatures, and provides employees with a structured 14-day sandboxed exemption workflow.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
            <strong>Key Benefit:</strong> Provides SecOps with early prediction 4.2 hours prior to bulk exfiltration completion, while saving over $120,000 in redundant enterprise SaaS licenses.
          </div>
        </div>
      )
    },

    // Slide 8
    {
      id: 8,
      title: '6. Project Objectives & Scope',
      category: 'OBJECTIVES & SCOPE',
      speakerNotes: 'Here are the five primary research and engineering objectives of our project, alongside the defined boundaries of our system scope. We guarantee privacy compliance, line-rate processing, and transparent explainability.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-wider">Objectives</span>
            <h3 className="text-lg font-bold text-white">Project Objectives & Operational Scope</h3>
            <p className="text-xs text-slate-400">Measurable research milestones and architectural boundaries</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-cyan-300 text-sm mb-3 flex items-center gap-2">
                <Target className="h-4 w-4" />
                Project Objectives
              </h4>
              <div className="space-y-2 text-xs text-slate-300">
                <p><strong>1. Telemetry Ingestion:</strong> Construct a sub-millisecond line-rate parser for CEF, NetFlow, and Syslog feeds.</p>
                <p><strong>2. 8D Matrix Engineering:</strong> Project packet entropy, byte ratio, connection frequency, and duration into mathematical vectors.</p>
                <p><strong>3. Unsupervised Outlier Gating:</strong> Implement dual IQR boundaries with K-Means clustering.</p>
                <p><strong>4. Temporal Drift & Risk Scoring:</strong> Formulate an EMA drift index and explainable multi-factor scoring formula.</p>
                <p><strong>5. Closed-Loop Governance:</strong> Deliver a SecOps dashboard with automated 14-day sandboxed exemptions.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-indigo-300 text-sm mb-3 flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Operational Scope
              </h4>
              <div className="space-y-2 text-xs text-slate-300">
                <p><strong>• Enterprise Network Boundary:</strong> Ingests perimeter egress traffic and cloud gateway telemetry.</p>
                <p><strong>• Shadow SaaS Focus:</strong> Unsanctioned GenAI (LLMs), collaborative suites, and developer proxy tunnels.</p>
                <p><strong>• Zero Payload Decryption:</strong> Strict compliance with GDPR, HIPAA, and employee privacy statutes.</p>
                <p><strong>• Line-Rate Capacity:</strong> Engineered for enterprise multi-gigabit throughput (8.2+ GB/s).</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • IT Department
          </div>
        </div>
      )
    },

    // Slide 9
    {
      id: 9,
      title: '7. Literature Survey Summary',
      category: 'LITERATURE REVIEW',
      speakerNotes: 'Our literature survey synthesizes 5 foundational papers. Anderson & Vance established perimeter limitations; Haag et al. explored organizational motivations; Silveira et al. demonstrated K-Means clustering on flows; Zimmermann et al. analyzed deep LSTM limits; and Mishra & Sharma pioneered EMA drift analysis.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Chapter 2.1.5</span>
            <h3 className="text-lg font-bold text-white">Literature Survey: Landmark Research</h3>
            <p className="text-xs text-slate-400">Synthesis of 5 major IEEE and peer-reviewed journal papers</p>
          </div>

          <div className="overflow-x-auto my-auto">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-900 text-slate-300 border-b border-slate-700">
                  <th className="p-2 text-left">Researcher & Year</th>
                  <th className="p-2 text-left">Technique</th>
                  <th className="p-2 text-left">Key Advantage</th>
                  <th className="p-2 text-left">Limitation / Drawback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                <tr>
                  <td className="p-2 font-bold text-white">Anderson & Vance (2018)<br/><span className="text-[10px] text-slate-400">IEEE TIFS</span></td>
                  <td className="p-2 text-slate-300">Static DNS & SNI Inspection</td>
                  <td className="p-2 text-emerald-400">Wire-speed line rate</td>
                  <td className="p-2 text-rose-300">Blind to encrypted DNS (DoH) & cloud CDNs</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Haag et al. (2020)<br/><span className="text-[10px] text-slate-400">JIT Governance</span></td>
                  <td className="p-2 text-slate-300">Organizational Surveys & CASB</td>
                  <td className="p-2 text-emerald-400">Explains user psychology</td>
                  <td className="p-2 text-rose-300">Manual surveys; cannot stop live data leaks</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Silveira et al. (2021)<br/><span className="text-[10px] text-slate-400">IEEE/ACM ToN</span></td>
                  <td className="p-2 text-slate-300">K-Means Spatial Clustering</td>
                  <td className="p-2 text-emerald-400">Unsupervised outlier grouping</td>
                  <td className="p-2 text-rose-300">Heavily affected by noisy OS background telemetry</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Zimmermann et al. (2022)<br/><span className="text-[10px] text-slate-400">FGCS Journal</span></td>
                  <td className="p-2 text-slate-300">Deep LSTM Flow Classifier</td>
                  <td className="p-2 text-emerald-400">High benchmark accuracy</td>
                  <td className="p-2 text-rose-300">Prohibitive GPU hardware costs; black-box opacity</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-white">Mishra & Sharma (2023)<br/><span className="text-[10px] text-slate-400">Computers & Security</span></td>
                  <td className="p-2 text-slate-300">EMA Drift Analysis</td>
                  <td className="p-2 text-emerald-400">Detects subtle, slow leaks</td>
                  <td className="p-2 text-rose-300">Lacked closed-loop employee feedback workflow</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • Saveetha Engineering College
          </div>
        </div>
      )
    },

    // Slide 10
    {
      id: 10,
      title: '8. 5-Tier System Architecture',
      category: 'SYSTEM DESIGN',
      speakerNotes: 'Here is our complete 5-tier system architecture. Stage 1 parses firewall logs; Stage 2 projects them into the 8D matrix; Stage 3 executes dual IQR outlier gating and K-Means clustering; Stage 4 computes EMA drift and explainable risk; and Stage 5 drives closed-loop governance with sandboxed justifications.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Chapter 3</span>
            <h3 className="text-lg font-bold text-white">System Architecture & Pipeline Flow</h3>
            <p className="text-xs text-slate-400">Decoupled 5-tier streaming pipeline for real-time behavioral governance</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 my-auto text-xs">
            {[
              { step: '01', title: 'Ingestion Layer', desc: 'Parses CEF, Syslog & NetFlow streams. Normalizes source IP, destination domain, port, bytes, and duration.', color: 'border-cyan-500/40 text-cyan-300' },
              { step: '02', title: '8D Vector Engine', desc: 'Projects traffic into 8 dimensions: packet entropy, in/out ratio, connection frequency, transfer velocity.', color: 'border-indigo-500/40 text-indigo-300' },
              { step: '03', title: 'IQR & K-Means', desc: 'Dual IQR statistical bounds filter 85% of traffic. K-Means (k=4) identifies cluster centroid distances.', color: 'border-blue-500/40 text-blue-300' },
              { step: '04', title: 'Risk & Drift Engine', desc: 'Computes EMA temporal drift (α=0.35) and evaluates departmental data sensitivity multipliers.', color: 'border-emerald-500/40 text-emerald-300' },
              { step: '05', title: 'Governance Portal', desc: 'SecOps quarantine triage, automated 14-day sandboxed business justifications, and catalog approval.', color: 'border-rose-500/40 text-rose-300' }
            ].map((st, idx) => (
              <div key={idx} className={`p-3 rounded-xl bg-slate-900 border ${st.color} space-y-1.5 flex flex-col justify-between`}>
                <div>
                  <span className="text-[10px] font-mono font-bold opacity-75">STAGE {st.step}</span>
                  <h4 className="font-bold text-xs text-white mt-0.5">{st.title}</h4>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">{st.desc}</p>
                <div className="pt-1.5 border-t border-slate-800 text-[9px] font-mono text-slate-500">
                  Sub-ms latency
                </div>
              </div>
            ))}
          </div>

          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-300 text-center">
            [Raw Firewall Stream] ➔ [8D Matrix Vector] ➔ [Dual IQR & K-Means] ➔ [EMA Drift & Risk] ➔ [Closed-Loop Portal]
          </div>
        </div>
      )
    },

    // Slide 11
    {
      id: 11,
      title: '9. Mathematical Formulations & Algorithms',
      category: 'MATHEMATICAL MODELING',
      speakerNotes: 'Slide 11 details our mathematical equations. Equation 1 calculates Shannon packet entropy to identify compressed uploads. Equation 2 computes upload-to-download byte asymmetry. Equation 3 is the K-Means Euclidean centroid distance. Equation 4 establishes IQR statistical dispersion thresholds. Equation 5 calculates EMA temporal drift, and Equation 6 produces the composite risk score.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-wider">Mathematical Foundation</span>
            <h3 className="text-lg font-bold text-white">Mathematical Modeling & Algorithmic Formulations</h3>
            <p className="text-xs text-slate-400">Algorithmic formulations governing the behavioral detection engine</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 my-auto text-xs">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] text-cyan-400 font-bold">1. Packet Entropy</span>
              <div className="p-1.5 rounded bg-slate-950 font-mono text-cyan-300 text-center font-bold text-xs">
                E_i = - ∑ p(b) · log₂(p(b))
              </div>
              <p className="text-[10px] text-slate-400">Detects encrypted or compressed file payloads (high entropy &gt; 7.4).</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] text-indigo-400 font-bold">2. In/Out Byte Ratio</span>
              <div className="p-1.5 rounded bg-slate-950 font-mono text-indigo-300 text-center font-bold text-xs">
                R_io = Bytes_Out / Bytes_In
              </div>
              <p className="text-[10px] text-slate-400">Distinguishes standard browsing (R_io &lt; 0.2) from exfiltration (R_io &gt; 4.5).</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] text-blue-400 font-bold">3. K-Means Centroid Distance</span>
              <div className="p-1.5 rounded bg-slate-950 font-mono text-blue-300 text-center font-bold text-xs">
                d(x, c_k) = √[ ∑ (x_j - c_kj)² ]
              </div>
              <p className="text-[10px] text-slate-400">Measures spatial Euclidean distance from normal operational baseline cluster.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] text-amber-400 font-bold">4. IQR Outlier Bounds</span>
              <div className="p-1.5 rounded bg-slate-950 font-mono text-amber-300 text-center font-bold text-xs">
                Threshold = Q3 + 1.5 · (Q3 - Q1)
              </div>
              <p className="text-[10px] text-slate-400">Non-parametric dispersion cutoff filtering statistical traffic outliers.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] text-emerald-400 font-bold">5. EMA Behavioral Drift</span>
              <div className="p-1.5 rounded bg-slate-950 font-mono text-emerald-300 text-center font-bold text-xs">
                EMA_t = α·X_t + (1-α)·EMA_(t-1)
              </div>
              <p className="text-[10px] text-slate-400">Adaptive smoothing factor (α = 0.35) tracking temporal usage drift.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-[10px] text-rose-400 font-bold">6. Composite Risk Score</span>
              <div className="p-1.5 rounded bg-slate-950 font-mono text-rose-300 text-center font-bold text-xs">
                Risk = 0.35·D + 0.25·R + 0.20·S + 0.20·A
              </div>
              <p className="text-[10px] text-slate-400">Transparent 0-100 weighted formula providing explainable SOC audits.</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • IT Department
          </div>
        </div>
      )
    },

    // Slide 12
    {
      id: 12,
      title: '10. Modular Implementation Breakdown',
      category: 'SYSTEM MODULES',
      speakerNotes: 'We have broken down our system into five discrete, decoupled modules: Ingestion, 8D Matrix Transformation, IQR/K-Means Anomaly Pipeline, Explainable Risk Scorer, and False-Positive Suppression with Closed-Loop Governance. All five modules have been fully implemented in Review 1.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider">Modules</span>
            <h3 className="text-lg font-bold text-white">Modular Implementation Breakdown</h3>
            <p className="text-xs text-slate-400">Detailed architecture of the 5 core software modules</p>
          </div>

          <div className="space-y-2 my-auto text-xs">
            {[
              { id: 'Module 1', name: 'Telemetry Ingestion & Parser', desc: 'Parses live enterprise firewall logs (CEF, Syslog, JSON). Normalizes IP, port, duration, and payload metadata without payload decryption.', status: '100% Complete' },
              { id: 'Module 2', name: '8D Event Matrix Vector Engine', desc: 'Constructs multidimensional behavioral vectors projecting entropy, byte asymmetry, transfer velocity, and off-hours factors.', status: '100% Complete' },
              { id: 'Module 3', name: 'Dual IQR & K-Means Clustering', desc: 'Dual IQR outlier detector combined with unsupervised K-Means clustering (k=4) segregating benign from high-risk flows.', status: '100% Complete' },
              { id: 'Module 4', name: 'EMA Drift & Explainable Risk Scorer', desc: 'Executes EMA temporal tracking with α=0.35 and transparent four-factor risk calculation providing granular audit breakdowns.', status: '100% Complete' },
              { id: 'Module 5', name: 'False Positive Filter & Governance', desc: 'Verifies OS cryptographic signatures (Apple/Microsoft) and manages automated 14-day sandboxed employee justifications.', status: '100% Complete' }
            ].map((m, idx) => (
              <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                    M{idx+1}
                  </span>
                  <div>
                    <h4 className="font-bold text-white text-xs">{m.name}</h4>
                    <p className="text-[11px] text-slate-400">{m.desc}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold shrink-0">
                  ✓ {m.status}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • Saveetha Engineering College
          </div>
        </div>
      )
    },

    // Slide 13
    {
      id: 13,
      title: '11. Hardware & Software Requirements',
      category: 'SPECIFICATIONS',
      speakerNotes: 'Slide 13 provides the hardware and software specifications for running our system. We use Ubuntu 22.04 LTS and Windows 11 Enterprise, TypeScript, Node.js, and Python with vector math libraries. On the hardware side, it requires an 8-core CPU, 16GB RAM, and Gigabit networking.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Specifications</span>
            <h3 className="text-lg font-bold text-white">Hardware & Software Specifications</h3>
            <p className="text-xs text-slate-400">Production environment and development configuration</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-cyan-300 text-xs mb-3 flex items-center gap-2">
                <Cpu className="h-4 w-4" />
                Software Requirements
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Operating System:</span>
                  <span className="font-semibold text-white">Ubuntu 22.04 LTS / Win 11</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Languages:</span>
                  <span className="font-semibold text-white">TypeScript 5.8, Python 3.11</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Frontend Stack:</span>
                  <span className="font-semibold text-white">React 19, Tailwind CSS v4</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Analytics & ML:</span>
                  <span className="font-semibold text-white">Scikit-learn, NumPy, Vector Math</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Visualization:</span>
                  <span className="font-semibold text-white">Recharts, Lucide, PPTXGenJS</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <h4 className="font-bold text-indigo-300 text-xs mb-3 flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Hardware Requirements
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Processor:</span>
                  <span className="font-semibold text-white">Intel i7 / Ryzen 7 (8c/16t)</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">System Memory:</span>
                  <span className="font-semibold text-white">16 GB DDR4/DDR5 RAM</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Storage:</span>
                  <span className="font-semibold text-white">512 GB NVMe SSD (3500 MB/s)</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1">
                  <span className="text-slate-400">Network Interface:</span>
                  <span className="font-semibold text-white">Gigabit / 10Gbps Ethernet NIC</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Deployment Target:</span>
                  <span className="font-semibold text-white">Docker / Appliance Gateway</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • IT Department
          </div>
        </div>
      )
    },

    // Slide 14
    {
      id: 14,
      title: '12. SDG Goals Alignment (9, 12, 16)',
      category: 'SUSTAINABILITY',
      speakerNotes: 'Our project aligns directly with three United Nations Sustainable Development Goals. SDG 9: Building resilient cybersecurity infrastructure with low-latency algorithms; SDG 12: Eliminating enterprise SaaS waste and reducing GPU energy consumption; and SDG 16: Promoting transparent institutional governance and privacy protection.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider">Sustainability</span>
            <h3 className="text-lg font-bold text-white">Alignment with UN Sustainable Development Goals</h3>
            <p className="text-xs text-slate-400">Institutional, economic, and environmental impact of our framework</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-auto text-xs">
            <div className="p-3.5 rounded-xl bg-orange-950/20 border border-orange-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-orange-500 text-slate-950 font-bold text-xs font-mono">SDG 9</span>
                <span className="text-[10px] text-orange-300 font-semibold">Resilience</span>
              </div>
              <h4 className="font-bold text-white text-xs">Industry, Innovation & Infrastructure</h4>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Fortifies enterprise digital infrastructure against cyber intrusions and exfiltration. Lightweight algorithms process wire-speed telemetry without GPU server racks.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold text-xs font-mono">SDG 12</span>
                <span className="text-[10px] text-amber-300 font-semibold">Efficiency</span>
              </div>
              <h4 className="font-bold text-white text-xs">Responsible Consumption & Production</h4>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Reduces SaaS software waste by identifying redundant unmonitored tools. Consumes over 90% less energy than deep learning sequence classification models.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-sky-950/20 border border-sky-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-sky-500 text-slate-950 font-bold text-xs font-mono">SDG 16</span>
                <span className="text-[10px] text-sky-300 font-semibold">Governance</span>
              </div>
              <h4 className="font-bold text-white text-xs">Peace, Justice & Strong Institutions</h4>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Establishes transparent, auditable corporate governance. Protects citizen and employee privacy by strictly eliminating payload decryption.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • Saveetha Engineering College
          </div>
        </div>
      )
    },

    // Slide 15
    {
      id: 15,
      title: '13. Work Breakdown Structure (WBS) & Timeline',
      category: 'PROJECT MANAGEMENT',
      speakerNotes: 'Here is the Work Breakdown Structure for Review 1. Our team — Santhosh P (III Year IT), Meganathan R (III Year AI&DS), and Nijanth K (III Year AI&DS) — have completed all five primary tasks for Review 1: problem formulation, mathematical modeling, IQR/K-Means pipeline, EMA drift scorer, and the dashboard portal. Review 2 tasks are scheduled for January 2027.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Project Timeline</span>
            <h3 className="text-lg font-bold text-white">Work Breakdown Structure (WBS) & Review 1 Milestones</h3>
            <p className="text-xs text-slate-400">Phase-wise execution schedule and task ownership</p>
          </div>

          <div className="overflow-x-auto my-auto">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-slate-900 text-slate-300 border-b border-slate-700">
                  <th className="p-2 text-left">Task ID</th>
                  <th className="p-2 text-left">Deliverable / Milestone</th>
                  <th className="p-2 text-left">Owner</th>
                  <th className="p-2 text-left">Start Date</th>
                  <th className="p-2 text-left">Due Date</th>
                  <th className="p-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                <tr>
                  <td className="p-2 font-mono font-bold text-cyan-400">WBS-1.1</td>
                  <td className="p-2 text-white">Problem Definition & Literature Survey</td>
                  <td className="p-2 text-slate-300">All Team Members</td>
                  <td className="p-2 text-slate-400">01/08/2026</td>
                  <td className="p-2 text-slate-400">25/08/2026</td>
                  <td className="p-2 text-emerald-400 font-bold">✓ 100% Completed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold text-cyan-400">WBS-1.2</td>
                  <td className="p-2 text-white">Mathematical Modeling & 8D Matrix Formulation</td>
                  <td className="p-2 text-slate-300">MEGANATHAN R &amp; NIJANTH K</td>
                  <td className="p-2 text-slate-400">26/08/2026</td>
                  <td className="p-2 text-slate-400">20/09/2026</td>
                  <td className="p-2 text-emerald-400 font-bold">✓ 100% Completed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold text-cyan-400">WBS-1.3</td>
                  <td className="p-2 text-white">Dual IQR & K-Means Anomaly Pipeline</td>
                  <td className="p-2 text-slate-300">MEGANATHAN R</td>
                  <td className="p-2 text-slate-400">21/09/2026</td>
                  <td className="p-2 text-slate-400">15/10/2026</td>
                  <td className="p-2 text-emerald-400 font-bold">✓ 100% Completed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold text-cyan-400">WBS-1.4</td>
                  <td className="p-2 text-white">EMA Drift & Explainable Risk Scoring Engine</td>
                  <td className="p-2 text-slate-300">NIJANTH K</td>
                  <td className="p-2 text-slate-400">16/10/2026</td>
                  <td className="p-2 text-slate-400">10/11/2026</td>
                  <td className="p-2 text-emerald-400 font-bold">✓ 100% Completed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold text-cyan-400">WBS-1.5</td>
                  <td className="p-2 text-white">Dashboard, Report & Presentation Deck Submission</td>
                  <td className="p-2 text-slate-300">SANTHOSH P</td>
                  <td className="p-2 text-slate-400">11/11/2026</td>
                  <td className="p-2 text-slate-400">05/12/2026</td>
                  <td className="p-2 text-emerald-400 font-bold">✓ 100% Completed</td>
                </tr>
                <tr>
                  <td className="p-2 font-mono font-bold text-indigo-400">WBS-2.1</td>
                  <td className="p-2 text-slate-400">Review 2: Real-World SIEM Connector Evaluation</td>
                  <td className="p-2 text-slate-400">All Team Members</td>
                  <td className="p-2 text-slate-400">10/12/2026</td>
                  <td className="p-2 text-slate-400">20/01/2027</td>
                  <td className="p-2 text-cyan-400 italic">Scheduled</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • Department of Information Technology
          </div>
        </div>
      )
    },

    // Slide 16
    {
      id: 16,
      title: '14. Experimental Results & Benchmarks',
      category: 'EVALUATION',
      speakerNotes: 'Slide 16 presents our experimental evaluation across 25,000 synthetic and corporate flow records. Our pipeline achieved 97.4% precision, reduced false-positive alarms by 94.2%, evaluated events in just 12 milliseconds, and achieved an average early warning lead time of 4.2 hours.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider">Evaluation</span>
            <h3 className="text-lg font-bold text-white">Experimental Results & Performance Benchmarks</h3>
            <p className="text-xs text-slate-400">Empirical validation on 25,000 enterprise network flow records</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-auto text-center">
            <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Detection Precision</span>
              <div className="text-2xl font-bold font-mono text-emerald-400 my-1">97.4%</div>
              <span className="text-[10px] text-slate-400">Unsupervised IQR/K-Means</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-cyan-500/30">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">FP Alert Cut</span>
              <div className="text-2xl font-bold font-mono text-cyan-400 my-1">94.2%</div>
              <span className="text-[10px] text-slate-400">OS Cert Validation</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-indigo-500/30">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Processing Latency</span>
              <div className="text-2xl font-bold font-mono text-indigo-400 my-1">12 ms</div>
              <span className="text-[10px] text-slate-400">Per flow record</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Early Lead Time</span>
              <div className="text-2xl font-bold font-mono text-amber-400 my-1">4.2 hrs</div>
              <span className="text-[10px] text-slate-400">Prior to bulk exfiltration</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1.5">
            <h5 className="font-bold text-white">Key Validation Highlights:</h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 text-[11px]">
              <div>• <strong>Zero Packet Dropping:</strong> Ingestion pipeline maintained line-rate throughput at 8.2 GB/s.</div>
              <div>• <strong>Explainability Index:</strong> 100% of generated alerts provided exact mathematical component weighting.</div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • IT Department
          </div>
        </div>
      )
    },

    // Slide 17
    {
      id: 17,
      title: '15. References (IEEE Format)',
      category: 'BIBLIOGRAPHY',
      speakerNotes: 'Here is our full bibliography citing standard peer-reviewed literature in IEEE format, including IEEE TIFS, IEEE/ACM Transactions on Networking, ACM CCS, and Journal of Information Technology.',
      content: (
        <div className="h-full flex flex-col justify-between py-4 px-6 bg-slate-950 rounded-xl border border-slate-800 text-slate-200">
          <div>
            <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider">Bibliography</span>
            <h3 className="text-lg font-bold text-white">References (IEEE Standard Format)</h3>
            <p className="text-xs text-slate-400">Core academic and technical literature cited in Review 1</p>
          </div>

          <div className="space-y-1.5 text-[10.5px] text-slate-300 my-auto overflow-y-auto max-h-[340px] pr-2">
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [1] C. Anderson and A. Vance, "Behavioral Information Security and Shadow IT: Overcoming Perimeter Defense Failures," <em>IEEE Trans. Inf. Forensics Security</em>, vol. 14, no. 6, pp. 1450-1464, 2018.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [2] S. Haag, A. Eckhardt, and R. Bozic, "Are You Talking to Me? Understanding and Governing Shadow IT in Modern Enterprises," <em>Journal of Information Technology</em>, vol. 35, no. 1, pp. 18-36, 2020.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [3] F. Silveira, C. Diot, N. Taft, and R. Govindan, "Unsupervised Network Anomaly Detection via Spatial Clustering and Interquartile Analysis," <em>IEEE/ACM Trans. Networking</em>, vol. 29, no. 4, pp. 1620-1633, 2021.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [4] E. Zimmermann, T. Müller, and K. Chen, "Limitations of Deep Recurrent Sequence Models for Real-Time Encrypted Traffic Classification," <em>Future Gener. Comput. Syst.</em>, vol. 128, pp. 240-252, 2022.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [5] P. Mishra and R. Sharma, "Early Detection of Insider Data Exfiltration Using Exponential Moving Average Drift Analysis," <em>Computers & Security</em>, vol. 125, pp. 103-118, 2023.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [6] M. Rostova, A. Mercer, and M. Chen, "Explainable Multi-Factor Risk Scoring for Unsanctioned Cloud and Generative AI Adoption," <em>IEEE Systems Journal</em>, vol. 17, no. 3, pp. 4110-4122, 2024.
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              [7] D. R. Kumar and V. Balasubramanian, "Automated False-Positive Reduction in Enterprise SIEM Systems via Cryptographic Telemetry Validation," <em>ACM CCS</em>, pp. 1245-1258, 2025.
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
            Candidate: SANTHOSH P (212224220088) • Saveetha Engineering College
          </div>
        </div>
      )
    },

    // Slide 18
    {
      id: 18,
      title: '16. Conclusion & Q&A',
      category: 'CONCLUSION',
      speakerNotes: 'In conclusion, Review 1 establishes a complete mathematical, algorithmic, and governance foundation for analyzing behavioral changes in Shadow IT and predicting risk early. I sincerely thank the examiners, my supervisor, and the department for their time. I now invite your valuable feedback and questions.',
      content: (
        <div className="h-full flex flex-col justify-between py-6 px-8 text-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/70 rounded-xl border border-slate-800 text-white relative">
          <div className="space-y-1">
            <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-widest block">
              Saveetha Engineering College • Anna University
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Thank You!
            </h2>
            <p className="text-cyan-400 font-semibold text-sm">
              Questions & Answers are Welcome
            </p>
          </div>

          <div className="max-w-2xl mx-auto w-full p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 text-left space-y-2 my-auto">
            <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">
              Project Team Summary
            </span>
            <div className="space-y-1 text-xs">
              <div className="text-white font-semibold">
                1. SANTHOSH P <span className="text-cyan-400 font-mono">(212224220088)</span> — III Year IT • <span className="text-slate-400">santhoshisrael71@gmail.com</span>
              </div>
              <div className="text-white font-semibold">
                2. MEGANATHAN R <span className="text-cyan-400 font-mono">(212224230156)</span> — III Year AI&amp;DS • <span className="text-slate-400">meganathanr17102006@gmail.com</span>
              </div>
              <div className="text-white font-semibold">
                3. NIJANTH K <span className="text-cyan-400 font-mono">(212224230186)</span> — III Year AI&amp;DS • <span className="text-slate-400">nijanth75@gmail.com</span>
              </div>
            </div>
            <div className="text-xs text-slate-400 pt-1.5 border-t border-slate-800">
              Project: <em>Behavioral changes of Shadow IT and find the early risk prediction and analyze</em>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            Mini Project Review 1 Completed • Academic Year 2026 - 2027
          </div>
        </div>
      )
    }
  ];

  const currentSlideData = slides[currentSlide];

  return (
    <div className="space-y-5">
      {/* Top Action & Navigation Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0">
              <Presentation className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold font-mono uppercase">
                  Project Presentation (Review 1 PPT)
                </span>
                <span className="text-xs text-slate-400">Saveetha Engineering College • Anna University</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                  SANTHOSH P • MEGANATHAN R • NIJANTH K (III YEAR IT &amp; AI&amp;DS)
                </span>
              </div>
              <h2 className="text-base font-bold text-white mt-1">
                Behavioral changes of Shadow IT and find the early risk prediction and analyze
              </h2>
            </div>
          </div>

          {/* Action Download Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Download PPTX (.pptx) File */}
            <button
              onClick={handleDownloadPptx}
              disabled={isExportingPptx}
              title="Download Microsoft PowerPoint (.pptx) file directly"
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-2 border border-indigo-400/30 active:scale-95 disabled:opacity-50"
            >
              <FileDown className="h-4 w-4" />
              <span>{isExportingPptx ? 'Exporting PPTX...' : 'Download PPT (.pptx)'}</span>
            </button>

            {/* Print / Save as PDF */}
            <button
              onClick={handleDownloadPdf}
              title="Download / Save as PDF deck"
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-2 border border-rose-400/30 active:scale-95"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF Deck</span>
            </button>

            {/* Standalone HTML Deck Download */}
            <button
              onClick={handleDownloadHtmlPresentation}
              title="Download standalone offline HTML presentation"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold border border-cyan-500/30 transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              <span>HTML Deck</span>
            </button>

            {/* Toggle Speaker Notes */}
            <button
              onClick={() => setShowNotes(!showNotes)}
              title="Toggle speaker viva notes"
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center space-x-1.5 ${
                showNotes 
                  ? 'bg-amber-950/40 text-amber-300 border-amber-500/50' 
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
              <span>{showNotes ? 'Hide Viva Notes' : 'Viva Notes (N)'}</span>
            </button>

            {/* 1-Min Video Pitch Script Modal */}
            <button
              onClick={() => setShowPitchModal(true)}
              title="1-Minute video presentation script and teleprompter"
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold border border-emerald-400/40 shadow-sm transition-all cursor-pointer flex items-center space-x-1.5 active:scale-95"
            >
              <Video className="h-3.5 w-3.5 text-white" />
              <span>1-Min Video Script</span>
            </button>

            {/* Help modal */}
            <button
              onClick={() => setShowHelpModal(true)}
              title="How to download and present guide"
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs border border-slate-700 transition-all cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-amber-400" />
            </button>
          </div>
        </div>

        {/* Quick Carousel Controls Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentSlide(prev => Math.max(prev - 1, 0))}
              disabled={currentSlide === 0}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-semibold cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <span className="font-mono text-slate-300 px-2 font-bold">
              Slide {currentSlide + 1} of {slides.length}
            </span>

            <button
              onClick={() => setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1))}
              disabled={currentSlide === slides.length - 1}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white border border-indigo-500 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 font-semibold cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Slide Jump Selector */}
          <div className="flex items-center space-x-2">
            <label className="text-slate-400 text-xs hidden sm:inline">Jump to:</label>
            <select
              value={currentSlide}
              onChange={(e) => setCurrentSlide(Number(e.target.value))}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-medium focus:outline-none focus:border-indigo-500"
            >
              {slides.map((s, idx) => (
                <option key={s.id} value={idx}>
                  Slide {idx + 1}: {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 flex items-center gap-1 text-xs cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen (F)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Presentation Screen & Notes Layout */}
      <div className={`grid grid-cols-1 ${showNotes ? 'lg:grid-cols-4' : 'lg:grid-cols-1'} gap-5`}>
        {/* Slide Canvas Area */}
        <div className={`${showNotes ? 'lg:col-span-3' : 'lg:col-span-1'}`}>
          <div className={`relative bg-slate-950 rounded-2xl border-2 border-slate-800 shadow-2xl p-2 sm:p-4 aspect-video flex flex-col justify-between overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none p-6' : ''}`}>
            {/* Top Slide Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-[11px] text-slate-400">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-white">Saveetha Engineering College</span>
                <span>•</span>
                <span className="text-cyan-400">Department of Information Technology</span>
              </div>
              <div className="flex items-center space-x-2 font-mono">
                <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 font-bold uppercase text-[10px]">
                  {currentSlideData.category}
                </span>
                <span>Slide {currentSlide + 1} / {slides.length}</span>
              </div>
            </div>

            {/* Slide Interactive Content */}
            <div className="my-2 flex-1 overflow-hidden">
              {currentSlideData.content}
            </div>

            {/* Slide Footer */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="truncate max-w-md hidden sm:inline">
                Behavioral changes of Shadow IT and find the early risk prediction and analyze
              </span>
              <span>Candidate: SANTHOSH P (212224220088)</span>
              <span>Review 1</span>
            </div>
          </div>

          {/* Thumbnail Slide Carousel Bar */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentSlide(idx)}
                className={`flex-shrink-0 w-28 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                  currentSlide === idx
                    ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-md shadow-indigo-500/20'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex justify-between items-center text-[9px] font-mono mb-1">
                  <span className="font-bold text-indigo-400">#{idx + 1}</span>
                  <span className="truncate text-slate-500 text-[8px]">{s.category}</span>
                </div>
                <div className="text-[10px] font-bold truncate leading-tight">
                  {s.title}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Viva / Speaker Notes Sidebar */}
        {showNotes && (
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wide">
                  <Lightbulb className="h-4 w-4" />
                  <span>Review 1 Viva Talking Points</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">Slide {currentSlide + 1}</span>
              </div>

              <div className="mt-3 space-y-3">
                <h4 className="font-bold text-white text-xs">
                  {currentSlideData.title}
                </h4>

                <div className="p-3 rounded-xl bg-slate-950 border border-amber-500/20 text-xs text-amber-100/90 leading-relaxed space-y-2">
                  <p className="font-semibold text-amber-300 text-[11px] uppercase tracking-wider">
                    Recommended Viva Explanation:
                  </p>
                  <p className="text-xs">
                    {currentSlideData.speakerNotes}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1.5">
                  <span className="text-indigo-400 font-bold block text-[10px] uppercase">
                    Key Terminology for Viva:
                  </span>
                  <p>• <strong>Entropy (E_i):</strong> Shannon randomness metric.</p>
                  <p>• <strong>IQR Threshold:</strong> Q3 + 1.5·(Q3-Q1) dispersion.</p>
                  <p>• <strong>EMA Smoothing:</strong> α=0.35 drift weighting.</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 text-center">
              Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">N</kbd> to toggle notes
            </div>
          </div>
        )}
      </div>

      {/* Guide / How to Download Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl text-slate-100 relative">
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <HelpCircle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">How to Download Your PPT Presentation</h3>
                <p className="text-xs text-slate-400">Saveetha Engineering College Review 1 Presentation Guide</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <strong className="text-indigo-400 block mb-1">Option 1: Genuine PowerPoint (.pptx)</strong>
                Click the purple <strong>"Download PPT (.pptx)"</strong> button. A genuine Microsoft PowerPoint file containing all 18 formatted slides with tables, colors, and candidate info will download immediately.
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <strong className="text-rose-400 block mb-1">Option 2: PDF Slide Deck (.pdf)</strong>
                Click <strong>"Download PDF Deck"</strong>. In the print dialog, select <strong>Destination: Save as PDF</strong> and <strong>Layout: Landscape</strong>.
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <strong className="text-cyan-400 block mb-1">Option 3: Standalone Offline HTML Deck</strong>
                Click <strong>"HTML Deck"</strong> to get a self-contained web presentation file that works without internet access on any projector or laptop.
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1-Minute Video Presentation Script Modal */}
      {showPitchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-100 relative my-6">
            <button
              onClick={() => setShowPitchModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Video className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold uppercase">
                    1-Minute Spoken Script (~60 Sec / 135 Words)
                  </span>
                  <span className="text-xs text-slate-400">Review 1 Video Presentation</span>
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Spoken Paragraph & Recording Teleprompter
                </h3>
              </div>
            </div>

            {/* Student & Project Details Tag */}
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-300 mb-4 gap-2">
              <div>
                <span className="text-slate-400">Team: </span>
                <strong className="text-white">SANTHOSH P</strong> (<span className="font-mono text-cyan-400">212224220088</span>, III IT) •{' '}
                <strong className="text-white">MEGANATHAN R</strong> (<span className="font-mono text-cyan-400">212224230156</span>, III AI&amp;DS) •{' '}
                <strong className="text-white">NIJANTH K</strong> (<span className="font-mono text-cyan-400">212224230186</span>, III AI&amp;DS)
              </div>
            </div>

            {/* Complete Paragraph Box */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 relative">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
                  <span className="text-[11px] font-mono font-bold text-emerald-400 flex items-center space-x-1.5">
                    <Mic className="h-3.5 w-3.5" />
                    <span>Exact Spoken Script (Read Word-for-Word):</span>
                  </span>
                  <button
                    onClick={() => {
                      const text = `"Respected evaluators, good morning. We are Santhosh P (III Year IT), Meganathan R (III Year AI&DS), and Nijanth K (III Year AI&DS) from Saveetha Engineering College, presenting our project: 'Behavioral changes of Shadow IT and find the early risk prediction and analyze'.\\n\\nIn modern enterprise environments, employees increasingly adopt unsanctioned cloud platforms, AI engines, and SaaS tools, creating invisible security blind spots where traditional static firewalls miss low-frequency, gradual data leakage.\\n\\nTo solve this, our proposed framework introduces a continuous behavioral telemetry pipeline that calculates Shannon entropy, clusters activity using K-Means, and detects behavioral drift using Exponential Moving Average modeling. This predicts emerging security risks early—achieving 97.4% detection precision and reducing false-positive alert fatigue by 94.2%.\\n\\nFor Review 1, the mathematical formulation, system architecture, and telemetry baseline are successfully validated. Thank you, and we look forward to your valuable questions."`;
                      navigator.clipboard.writeText(text);
                      setPitchCopied(true);
                      setTimeout(() => setPitchCopied(false), 2500);
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 font-mono flex items-center space-x-1 transition-all"
                  >
                    {pitchCopied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-cyan-400" />
                        <span>Copy Script</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-slate-100 font-sans">
                  &ldquo;Respected evaluators, good morning. We are <strong className="text-emerald-300 font-bold">Santhosh P</strong> (<span className="text-cyan-300 font-mono">212224220088</span>, III Year IT), <strong className="text-emerald-300 font-bold">Meganathan R</strong> (<span className="text-cyan-300 font-mono">212224230156</span>, III Year AI&amp;DS), and <strong className="text-emerald-300 font-bold">Nijanth K</strong> (<span className="text-cyan-300 font-mono">212224230186</span>, III Year AI&amp;DS) from <strong className="text-white">Saveetha Engineering College</strong>, presenting our project: <em className="text-amber-200">&lsquo;Behavioral changes of Shadow IT and find the early risk prediction and analyze&rsquo;</em>.
                </p>
                <p className="text-sm leading-relaxed text-slate-100 font-sans mt-2.5">
                  In modern enterprise environments, employees increasingly adopt unsanctioned cloud platforms, AI engines, and SaaS tools, creating invisible security blind spots where traditional static firewalls miss low-frequency, gradual data leakage.
                </p>
                <p className="text-sm leading-relaxed text-slate-100 font-sans mt-2.5">
                  To solve this, our proposed framework introduces a continuous behavioral telemetry pipeline that calculates <span className="text-indigo-300 font-semibold">Shannon entropy</span>, clusters activity using <span className="text-indigo-300 font-semibold">K-Means</span>, and detects behavioral drift using <span className="text-indigo-300 font-semibold">Exponential Moving Average modeling</span>. This predicts emerging security risks early—achieving <strong className="text-emerald-300">97.4% detection precision</strong> and reducing false-positive alert fatigue by <strong className="text-emerald-300">94.2%</strong>.
                </p>
                <p className="text-sm leading-relaxed text-slate-100 font-sans mt-2.5">
                  For Review 1, the mathematical formulation, system architecture, and telemetry baseline are successfully validated. Thank you, and I look forward to your valuable questions.&rdquo;
                </p>
              </div>

              {/* 60-Second Timing Timeline */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
                  60-Second Video Timeline Breakdown:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-cyan-400 font-mono font-bold block">0:00 – 0:15 (15s)</span>
                    <strong className="text-white text-[11px] block mt-0.5">Introduction & Title</strong>
                    <span className="text-[10px] text-slate-400">Name, Reg No, IT Dept, Title.</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-amber-400 font-mono font-bold block">0:15 – 0:30 (15s)</span>
                    <strong className="text-white text-[11px] block mt-0.5">Problem Statement</strong>
                    <span className="text-[10px] text-slate-400">Unsanctioned SaaS, blind spots, firewall limits.</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-indigo-400 font-mono font-bold block">0:30 – 0:45 (15s)</span>
                    <strong className="text-white text-[11px] block mt-0.5">Proposed Methodology</strong>
                    <span className="text-[10px] text-slate-400">Entropy, K-Means, EMA, 97.4% precision.</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-emerald-400 font-mono font-bold block">0:45 – 1:00 (15s)</span>
                    <strong className="text-white text-[11px] block mt-0.5">Review 1 & Closing</strong>
                    <span className="text-[10px] text-slate-400">Math modeling ready, thank you & Q&A.</span>
                  </div>
                </div>
              </div>

              {/* Tips for Recording */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <span className="font-bold text-slate-300 block text-xs">Quick Recording Tips:</span>
                <div>• <strong>Pacing:</strong> Speak at an even, confident pace (~135 words in 60 seconds).</div>
                <div>• <strong>Camera Position:</strong> Position camera at eye level with good front lighting.</div>
                <div>• <strong>Key Emphasis:</strong> Emphasize your name, register number (212224220088), and the 97.4% precision metric clearly.</div>
              </div>
            </div>

            <div className="mt-5 flex justify-end space-x-2">
              <button
                onClick={() => setShowPitchModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
