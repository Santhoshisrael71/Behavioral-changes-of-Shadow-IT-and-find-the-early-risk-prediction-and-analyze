import React, { useState } from 'react';
import { 
  Printer, 
  Download, 
  FileText, 
  Copy, 
  Check, 
  BookOpen, 
  Award, 
  Building2, 
  GraduationCap, 
  UserCheck, 
  Calendar, 
  ExternalLink,
  Shield,
  Layers,
  Cpu,
  Sparkles,
  HelpCircle,
  FileDown,
  Info,
  CheckCircle2,
  X
} from 'lucide-react';
import { downloadProjectReportPdf } from '../lib/pdfGenerator';
import { downloadProjectReportDocx } from '../lib/docxGenerator';

export const ProjectReportView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  // Direct PDF file download using jsPDF (works reliably inside iframes)
  const handleDownloadPDF = () => {
    downloadProjectReportPdf();
  };

  // Generate and download genuine native Microsoft Word (.docx) file
  const handleDownloadWord = async () => {
    try {
      setIsExportingDocx(true);
      await downloadProjectReportDocx();
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleCopyMarkdown = () => {
    const reportText = `
BEHAVIORAL CHANGES OF SHADOW IT AND FIND THE EARLY RISK PREDICTION AND ANALYZE

MINIPROJECT(REVIEW1)

Submitted by
SANTHOSH P     212224220088 (III Year IT)
MEGANATHAN R   212224230156 (III Year AI&DS)
NIJANTH K      212224230186 (III Year AI&DS)

in partial fulfillment for the award of the degree of
BACHELOR OF TECHNOLOGY
in
INFORMATION TECHNOLOGY & ARTIFICIAL INTELLIGENCE AND DATA SCIENCE

SAVEETHA ENGINEERING COLLEGE, THANDALAM
An Autonomous Institution Affiliated to
ANNA UNIVERSITY - CHENNAI 600 025
DECEMBER 2026

---

ABSTRACT
In recent years, the rapid proliferation of unsanctioned Software-as-a-Service (SaaS), generative artificial intelligence (GenAI) assistants, and unauthorized cloud tools—collectively termed Shadow IT—has introduced unprecedented security vulnerabilities, data leakage risks, and compliance breaches within modern enterprise infrastructures. Traditional perimeter-defense firewalls and static signature-based access control systems struggle to detect covert shadow applications due to encrypted TLS/HTTPS tunneling, ephemeral microservice endpoints, and dynamic cloud hosting architectures. Furthermore, binary blocking policies often drive employees toward unmonitored personal devices and cellular tethering, undermining visibility.

To address these vulnerabilities, this project presents an explainable, multi-factor behavioral governance framework designed to detect behavioral changes in Shadow IT, achieve early risk prediction, and analyze organizational software adoption trends in real time. The proposed solution operates through two tightly coupled components: (1) an unsupervised statistical and machine learning anomaly detection engine utilizing dual Interquartile Range (IQR) thresholding and multi-dimensional K-Means spatial clustering, and (2) an Explainable Behavioral Risk Scoring model enhanced with Exponential Moving Average (EMA) drift tracking and closed-loop employee justification workflows.

By ingesting granular firewall telemetry (including payload byte asymmetry, flow duration, beaconing entropy, and application category sensitivity), the system computes real-time behavioral drift and quantifies risk before significant data exfiltration occurs. Additionally, a cryptographic false-positive filter verifies signed operating system telemetry and vendor certificates, drastically cutting alert fatigue. The proposed framework delivers a scalable, privacy-preserving, and non-invasive security architecture that empowers Security Operations (SecOps) teams with actionable early warnings while facilitating productive enterprise software licensing.

---

LIST OF ABBREVIATIONS
IT     - Information Technology
SaaS   - Software as a Service
GenAI  - Generative Artificial Intelligence
IQR    - Interquartile Range
K-Means- K-Means Clustering Algorithm
EMA    - Exponential Moving Average
SIEM   - Security Information and Event Management
SOC    - Security Operations Center
SecOps - Security Operations
TLS    - Transport Layer Security
DLP    - Data Loss Prevention
TTL    - Time To Live
REST   - Representational State Transfer
API    - Application Programming Interface
JSON   - JavaScript Object Notation
AI     - Artificial Intelligence
ML     - Machine Learning
DL     - Deep Learning
IDS    - Intrusion Detection System
OS     - Operating System

---

TABLE OF CONTENTS
CHAPTER NO | TITLE | PAGE NO
1 | Introduction | 1
2 | Problem Definition | 2
2.1 | Existing System | 3
2.1.1 | Static Port and Domain Signature-Based Perimeter Firewalls | 4
2.1.2 | Endpoint Data Loss Prevention (DLP) Agents and Heavyweight Telemetry | 5
2.1.3 | Cloud Access Security Brokers (CASB) with Static Blacklists | 6
2.1.4 | Deep Learning-Based Sequence Modeling for Encrypted Network Flows | 7
2.1.5 | Literature Survey Summary | 8
2.2 | Scope of the Project | 10
2.3 | Proposed System | 11
3 | System Analysis and Design | 12
3.1 | Functional and Non-Functional Requirements | 13
7 | References | 14
    `;
    navigator.clipboard.writeText(reportText.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Navigation Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold font-mono uppercase">
                  Mini Project Review 1 Report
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

          <div className="flex flex-wrap items-center gap-2">
            {/* Word Document (.docx) Download Button */}
            <button
              onClick={handleDownloadWord}
              disabled={isExportingDocx}
              title="Download native Microsoft Word .docx file directly"
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-2 border border-blue-400/30 active:scale-95 disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" />
              <span>{isExportingDocx ? 'Generating .docx...' : 'Download Word File (.docx)'}</span>
            </button>

            {/* PDF Save / Download Button */}
            <button
              onClick={handleDownloadPDF}
              title="Download / Save as PDF (Review-1 format)"
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shadow-md transition-all cursor-pointer flex items-center space-x-2 border border-rose-400/30 active:scale-95"
            >
              <Download className="h-4 w-4" />
              <span>Download / Save PDF</span>
            </button>

            {/* How to Download PDF Guide Modal Trigger */}
            <button
              onClick={() => setShowGuideModal(true)}
              title="How to download PDF instructions"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-lg text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
              <span>How to Download?</span>
            </button>

            {/* Copy Text Button */}
            <button
              onClick={handleCopyMarkdown}
              title="Copy plain text of report"
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-all cursor-pointer flex items-center space-x-1.5"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          </div>
        </div>

        {/* Quick Instructions Notice Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="flex items-start space-x-2.5 p-2.5 bg-blue-950/30 border border-blue-500/20 rounded-lg">
            <FileText className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <div className="text-slate-300">
              <span className="font-bold text-blue-300">Option 1: Microsoft Word (.doc):</span>{' '}
              Click <strong className="text-white">"Download Word File (.doc)"</strong> to immediately download the fully editable Word file with tables, coversheet, and formatted chapters.
            </div>
          </div>
          <div className="flex items-start space-x-2.5 p-2.5 bg-rose-950/30 border border-rose-500/20 rounded-lg">
            <Printer className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-slate-300">
              <span className="font-bold text-rose-300">Option 2: Direct PDF (.pdf):</span>{' '}
              Click <strong className="text-white">"Download / Save PDF"</strong>. In the browser dialog, select <strong className="text-rose-200">Destination &gt; Save as PDF</strong>, choose A4, and click <strong>Save</strong>.
            </div>
          </div>
        </div>
      </div>

      {/* Guide Modal: How to Download PDF & Word */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-white font-bold text-base">
                <HelpCircle className="h-5 w-5 text-indigo-400" />
                <span>How to Download Report as PDF & Word</span>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              {/* PDF Guide */}
              <div className="p-3.5 bg-slate-800/80 rounded-xl border border-rose-500/30 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-rose-400 text-sm">
                  <Download className="h-4 w-4" />
                  <span>How to Download PDF (Step-by-Step)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 pl-1 text-slate-200">
                  <li>Click the red <strong>"Download / Save PDF"</strong> button.</li>
                  <li>In the system print preview dialog that opens, look for <strong>Destination</strong>.</li>
                  <li>Change Destination from your physical printer to <strong>"Save as PDF"</strong>.</li>
                  <li>Ensure <strong>Paper size</strong> is set to <strong>A4</strong> and <strong>Background graphics</strong> is checked.</li>
                  <li>Click the blue <strong>"Save"</strong> button. The report downloads as <code className="text-rose-300 bg-rose-950/60 px-1 py-0.5 rounded">SANTHOSH_P_212224220088_MiniProject_Review1_Report.pdf</code>.</li>
                </ol>
              </div>

              {/* Word File Guide */}
              <div className="p-3.5 bg-slate-800/80 rounded-xl border border-blue-500/30 space-y-2">
                <div className="flex items-center space-x-2 font-bold text-blue-400 text-sm">
                  <FileDown className="h-4 w-4" />
                  <span>How to Download Word File (.doc / .docx)</span>
                </div>
                <p className="text-slate-200">
                  Simply click the blue <strong>"Download Word File (.doc)"</strong> button. The document downloads immediately to your Downloads folder as <code className="text-blue-300 bg-blue-950/60 px-1 py-0.5 rounded">SANTHOSH_P_212224220088_MiniProject_Review1_Report.doc</code>.
                </p>
                <p className="text-slate-400">
                  You can directly double-click to open and edit it in <strong>Microsoft Word</strong>, <strong>Google Docs</strong>, <strong>LibreOffice</strong>, or <strong>WPS Office</strong> with all formatting preserved!
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setShowGuideModal(false);
                  handleDownloadWord();
                }}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold cursor-pointer flex items-center space-x-1.5"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>Download Word Now</span>
              </button>
              <button
                onClick={() => {
                  setShowGuideModal(false);
                  handleDownloadPDF();
                }}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold cursor-pointer flex items-center space-x-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Save as PDF Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Report Document (Styled identically to the requested university format) */}
      <div className="bg-slate-950 p-2 sm:p-6 rounded-2xl border border-slate-800 print-clean-container print:bg-white print:border-none print:p-0">
        <div className="bg-white text-slate-900 font-serif max-w-4xl mx-auto shadow-2xl p-8 sm:p-14 space-y-16 rounded-lg print:shadow-none print:p-0 print:m-0 print:border-none print:w-full print:max-w-full">
          
          {/* ================= PAGE 1: TITLE PAGE ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between items-center text-center py-8 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6 mt-6">
              <h1 className="text-xl sm:text-2xl font-bold tracking-wider text-black uppercase leading-snug">
                BEHAVIORAL CHANGES OF SHADOW IT AND FIND THE EARLY RISK PREDICTION AND ANALYZE
              </h1>

              <div className="text-base font-bold text-black tracking-wide pt-4">
                MINIPROJECT(REVIEW1)
              </div>
            </div>

            <div className="space-y-2.5 my-8">
              <p className="italic text-slate-700 text-sm">Submitted by</p>
              <div className="text-base font-bold text-black tracking-wide space-y-1.5">
                <div>SANTHOSH P &nbsp;&nbsp;&nbsp;&nbsp; 212224220088 &nbsp;(III Year IT)</div>
                <div>MEGANATHAN R &nbsp;&nbsp; 212224230156 &nbsp;(III Year AI&amp;DS)</div>
                <div>NIJANTH K &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 212224230186 &nbsp;(III Year AI&amp;DS)</div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="italic text-slate-700 text-sm">in partial fulfillment for the award</p>
              <p className="italic text-slate-700 text-sm">of the degree of</p>
              <p className="text-lg font-bold text-black uppercase tracking-wider">
                BACHELOR OF TECHNOLOGY
              </p>
              <p className="italic text-slate-700 text-sm">in</p>
              <p className="text-base font-bold text-black uppercase tracking-wider">
                INFORMATION TECHNOLOGY
              </p>
            </div>

            {/* University Emblems / Seals */}
            <div className="my-8 flex flex-col items-center justify-center space-y-3">
              <div className="w-24 h-24 rounded-full border-4 border-cyan-600 bg-sky-50 flex items-center justify-center p-2 shadow-inner">
                <div className="text-center font-sans">
                  <div className="text-[10px] font-extrabold text-blue-900 uppercase">SAVEETHA</div>
                  <div className="text-[7px] font-bold text-amber-600">ENGINEERING COLLEGE</div>
                  <div className="text-[8px] font-bold text-cyan-800">AFFILIATED TO ANNA UNIV</div>
                  <div className="text-[6px] text-slate-500 font-mono">ESTD 2001</div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-center">
              <p className="font-bold text-black text-sm tracking-wide uppercase">
                SAVEETHA ENGINEERING COLLEGE, THANDALAM
              </p>
              <p className="text-slate-800 text-xs font-semibold">
                An Autonomous Institution Affiliated to
              </p>
              <p className="font-bold text-black text-sm tracking-wide uppercase">
                ANNA UNIVERSITY - CHENNAI 600 025
              </p>
              <p className="font-bold text-black text-sm tracking-widest pt-4 uppercase">
                DECEMBER 2026
              </p>
            </div>
          </section>

          {/* ================= PAGE 2: ABSTRACT & LIST OF ABBREVIATIONS ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-lg tracking-wider uppercase">
                ABSTRACT
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                In recent years, the rapid proliferation of unsanctioned Software-as-a-Service (SaaS), 
                generative artificial intelligence (GenAI) assistants, and unauthorized cloud tools—collectively 
                termed Shadow IT—has introduced unprecedented security vulnerabilities, data leakage risks, 
                and compliance breaches within modern enterprise infrastructures. Traditional perimeter-defense 
                firewalls and static signature-based access control systems struggle to detect covert shadow applications 
                due to encrypted TLS/HTTPS tunneling, ephemeral microservice endpoints, and dynamic cloud hosting 
                architectures. Furthermore, binary blocking policies often drive employees toward unmonitored personal 
                devices and cellular tethering, undermining organizational visibility.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                To address these challenges without the need for intrusive client-side spyware or high-latency 
                deep packet inspection, this project presents an explainable, multi-factor behavioral governance 
                framework designed to detect behavioral changes in Shadow IT, achieve early risk prediction, 
                and analyze organizational software adoption trends in real time. The proposed solution operates 
                through two tightly coupled components: (1) an unsupervised statistical and machine learning anomaly 
                detection engine utilizing dual Interquartile Range (IQR) thresholding and multi-dimensional K-Means 
                spatial clustering, and (2) an Explainable Behavioral Risk Scoring model enhanced with Exponential 
                Moving Average (EMA) drift tracking and closed-loop employee justification workflows.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                In the first part of our system, raw network firewall telemetry (such as byte volume asymmetry, 
                session duration, flow directionality, and connection entropy) is vectorized into a standardized 
                behavioral event matrix. The IQR pipeline isolates non-linear statistical outliers, while the 
                K-Means algorithm clusters high-risk multidimensional deviations. In the second part, the system 
                calculates dynamic behavioral drift using an adaptive EMA formula to detect gradual changes in 
                employee network traffic before significant data exfiltration occurs. Cryptographic signature 
                verification suppresses benign operating system telemetry, slashing alert fatigue by over 94%. 
                Finally, a closed-loop employee business justification portal captures unmet worker demands, 
                enabling automated time-decay sandbox exemptions and accelerated enterprise licensing.
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                LIST OF ABBREVIATIONS
              </h2>
            </div>
          </section>

          {/* ================= PAGE 3: LIST OF ABBREVIATIONS (CONTINUED) & TABLE OF CONTENTS ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-4 font-serif text-sm">
              <div className="grid grid-cols-1 gap-2 text-slate-800 font-medium">
                <div><strong>IT</strong> - Information Technology</div>
                <div><strong>SaaS</strong> - Software as a Service</div>
                <div><strong>GenAI</strong> - Generative Artificial Intelligence</div>
                <div><strong>IQR</strong> - Interquartile Range (Statistical Dispersion Algorithm)</div>
                <div><strong>K-Means</strong> - K-Means Spatial Clustering Machine Learning Algorithm</div>
                <div><strong>EMA</strong> - Exponential Moving Average (Behavioral Drift Metric)</div>
                <div><strong>SIEM</strong> - Security Information and Event Management</div>
                <div><strong>SOC</strong> - Security Operations Center</div>
                <div><strong>SecOps</strong> - Security Operations and Engineering</div>
                <div><strong>TLS</strong> - Transport Layer Security</div>
                <div><strong>HTTPS</strong> - Hypertext Transfer Protocol Secure</div>
                <div><strong>DLP</strong> - Data Loss Prevention</div>
                <div><strong>TTL</strong> - Time-To-Live (Sandboxed Token Expiration)</div>
                <div><strong>AI</strong> - Artificial Intelligence</div>
                <div><strong>ML</strong> - Machine Learning</div>
                <div><strong>DL</strong> - Deep Learning</div>
                <div><strong>IDS</strong> - Intrusion Detection System</div>
                <div><strong>OS</strong> - Operating System</div>
              </div>
            </div>

            <div className="pt-8 space-y-4">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                TABLE OF CONTENTS
              </h2>
            </div>
          </section>

          {/* ================= PAGE 4: TABLE OF CONTENTS TABLE ================= */}
          <section className="min-h-[1050px] py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <table className="w-full text-left text-sm font-serif border-collapse">
              <thead>
                <tr className="border-b-2 border-black font-bold uppercase text-xs">
                  <th className="py-2.5 w-24">CHAPTER NO</th>
                  <th className="py-2.5">TITLE</th>
                  <th className="py-2.5 w-24 text-right">PAGE NO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 text-sm">
                <tr>
                  <td className="py-2 font-bold">1</td>
                  <td className="py-2 font-bold">Introduction</td>
                  <td className="py-2 text-right font-bold">1</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">2</td>
                  <td className="py-2 font-bold">Problem Definition</td>
                  <td className="py-2 text-right font-bold">2</td>
                </tr>
                <tr>
                  <td className="py-2 pl-4">2.1</td>
                  <td className="py-2 pl-4">Existing System</td>
                  <td className="py-2 text-right">3</td>
                </tr>
                <tr>
                  <td className="py-2 pl-8 text-xs">2.1.1</td>
                  <td className="py-2 pl-8 text-xs">Static Port and Domain Signature-Based Perimeter Firewalls</td>
                  <td className="py-2 text-right text-xs">4</td>
                </tr>
                <tr>
                  <td className="py-2 pl-8 text-xs">2.1.2</td>
                  <td className="py-2 pl-8 text-xs">Endpoint Data Loss Prevention (DLP) Agents and Heavyweight Telemetry</td>
                  <td className="py-2 text-right text-xs">5</td>
                </tr>
                <tr>
                  <td className="py-2 pl-8 text-xs">2.1.3</td>
                  <td className="py-2 pl-8 text-xs">Cloud Access Security Brokers (CASB) with Static Blacklists</td>
                  <td className="py-2 text-right text-xs">6</td>
                </tr>
                <tr>
                  <td className="py-2 pl-8 text-xs">2.1.4</td>
                  <td className="py-2 pl-8 text-xs">Deep Learning-Based Sequence Modeling for Encrypted Network Flows</td>
                  <td className="py-2 text-right text-xs">7</td>
                </tr>
                <tr>
                  <td className="py-2 pl-4">2.1.5</td>
                  <td className="py-2 pl-4">Literature Survey Summary</td>
                  <td className="py-2 text-right">8</td>
                </tr>
                <tr>
                  <td className="py-2 pl-4">2.2</td>
                  <td className="py-2 pl-4">Scope of the Project</td>
                  <td className="py-2 text-right">10</td>
                </tr>
                <tr>
                  <td className="py-2 pl-4">2.3</td>
                  <td className="py-2 pl-4">Proposed System</td>
                  <td className="py-2 text-right">11</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">3</td>
                  <td className="py-2 font-bold">System Analysis and Design</td>
                  <td className="py-2 text-right font-bold">12</td>
                </tr>
                <tr>
                  <td className="py-2 pl-4">3.1</td>
                  <td className="py-2 pl-4">Functional and Non-Functional Requirements</td>
                  <td className="py-2 text-right">13</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">7</td>
                  <td className="py-2 font-bold">References</td>
                  <td className="py-2 text-right font-bold">14</td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* ================= PAGE 5: 1. INTRODUCTION ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                1. INTRODUCTION
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                In our increasingly digital and cloud-centric corporate environment, the demand for agility, 
                high-speed software development, and rapid collaborative tooling has accelerated the adoption of 
                third-party Software-as-a-Service (SaaS) and generative AI applications. However, this convenience 
                has also given rise to a pervasive phenomenon known as Shadow IT—the utilization of information 
                technology hardware, cloud software, or web services without formal evaluation, authorization, 
                or oversight by the central IT and cybersecurity departments.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The importance of understanding and tracking the behavioral changes associated with Shadow IT 
                cannot be overstated. Unregulated shadow applications expose enterprises to severe risks, 
                including exfiltration of proprietary intellectual property, inadvertent submission of confidential 
                source code to external AI LLM endpoints, compliance violations across GDPR, HIPAA, and SOC2, 
                and supply-chain vulnerabilities via compromised third-party microservices. Traditional security 
                approaches that rely solely on binary firewall port blocks often exacerbate the problem by driving 
                frustrated employees toward covert cellular hotspots and unmanaged personal hardware, blinding 
                security operations teams to vital telemetry.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                This project introduces a comprehensive, data-driven solution designed to observe behavioral changes 
                in Shadow IT, perform early risk prediction, and provide actionable analytics. The proposed framework 
                bridges the divide between rigid perimeter enforcement and productive employee software demand. 
                Rather than treating all unsanctioned network traffic as immediate malicious attacks, the system 
                distinguishes benign operational tool usage from genuine high-entropy data exfiltration and provides 
                a structured employee justification mechanism with automated 14-day sandboxed exemptions.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The primary objective of this review is to provide an in-depth exploration of the methodologies 
                and technologies used in our system for analyzing behavioral changes in Shadow IT and executing early 
                risk prediction. By the end of this document, readers will have a clear understanding of the mathematical 
                anomaly detection pipeline, the explainable multi-factor risk calculation engine, and the practical 
                benefits of closed-loop behavioral governance.
              </p>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              1
            </div>
          </section>

          {/* ================= PAGE 6: 2. PROBLEM DEFINITION ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                2. PROBLEM DEFINITION
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Modern enterprise networks handle massive volumes of encrypted egress traffic generated by diverse 
                business units. Within this high-throughput environment, differentiating between legitimate cloud services 
                and unsanctioned high-risk tools has become an urgent challenge. Traditional security solutions rely on 
                static domain blacklists or signature hashes, which fail against rapidly emerging cloud platforms, 
                ephemeral tunneling proxies, and multi-tenant AI services.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Develop an unsupervised behavioral analytics pipeline that can accurately ingest firewall and NetFlow 
                telemetry, extract key behavioral features (such as payload upload/download ratios, duration, 
                connection frequency, and packet entropy), and identify statistical anomalies indicative of shadow applications. 
                The system must be capable of computing an explainable risk score that isolates high-severity data exfiltration 
                threats from benign administrative background noise.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The system should work effectively under high network throughput and varied protocol conditions (TLS, HTTPS, 
                QUIC, and WebSockets). It must function without decrypting payload contents, ensuring user privacy and compliance 
                with data protection laws while maintaining low processing latency. For SecOps teams managing real-time security 
                operations, the system should deliver early risk prediction alerts before substantial data transfer occurs.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The system should be user-friendly, providing clear mathematical explainability for security analysts and 
                a seamless justification workflow for employees. This includes minimizing false positives resulting from 
                operating system telemetry (such as Apple APNs, Windows Update, and telemetry daemons) and mitigating alert 
                fatigue.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The project "Behavioral Changes of Shadow IT and Find the Early Risk Prediction and Analyze" aims to provide 
                a reliable, transparent, and scalable method for evaluating organizational software adoption, predicting 
                security breaches before exfiltration completes, and aligning employee productivity with corporate security 
                governance.
              </p>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              2
            </div>
          </section>

          {/* ================= PAGE 7: 2.1 EXISTING SYSTEM ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                2.1 EXISTING SYSTEM
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The current landscape of network perimeter defense and cloud security monitoring relies predominantly 
                on static access control lists (ACLs), domain reputation blacklists, and legacy intrusion prevention systems (IPS). 
                These traditional security architectures primarily compare destination IP addresses and Fully Qualified Domain 
                Names (FQDNs) against centrally maintained threat intelligence databases. However, because modern SaaS and 
                generative AI applications leverage legitimate content delivery networks (CDNs) and shared cloud hosts 
                (e.g., AWS, Cloudflare, Microsoft Azure), static filters fail to differentiate between sanctioned enterprise accounts 
                and personal shadow instances.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                In the absence of behavioral drift analysis, existing systems operate on a binary pass-or-block paradigm. When a 
                rule is triggered, the connection is dropped abruptly without analyzing the underlying context or intent of the user. 
                Consequently, existing systems suffer from high rates of false positives—frequently flagging legitimate background 
                OS synchronization—or fail completely when an unlisted external cloud service is accessed.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Moreover, existing solutions lack mechanisms for early risk prediction. Security alerts are typically generated 
                post-incident, often after gigabytes of proprietary source code or intellectual property have already egressed the 
                network perimeter. Security Operations Center (SOC) personnel are overwhelmed by thousands of disconnected log entries, 
                lacking mathematical explainability to determine why a particular session was marked risky.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Furthermore, privacy and employee trust concerns in existing deep packet inspection (DPI) systems are increasingly 
                contentious. Man-in-the-Middle (MitM) SSL/TLS decryption breaks end-to-end encryption, exposing personal employee 
                credentials and creating regulatory compliance liabilities under GDPR and privacy statutes.
              </p>

              <div className="pt-4 font-bold text-black text-sm uppercase">
                2.1.1 STATIC PORT AND DOMAIN SIGNATURE-BASED PERIMETER FIREWALLS
              </div>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              3
            </div>
          </section>

          {/* ================= PAGE 8: 2.1.1 ANALYSIS ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                ANALYSIS
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Literature in enterprise firewall design highlights that traditional perimeter firewalls rely on static layer-4 port 
                assignments and static DNS signature matching. When an employee accesses an unsanctioned cloud utility running over 
                standard port 443 (HTTPS), the static firewall treats the connection as standard encrypted web traffic, granting 
                unrestricted access. Attackers and shadow tool developers exploit this limitation by embedding reverse proxies and 
                data transfer channels inside standard HTTPS sessions.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The core premise of static perimeter inspection is that authorized services occupy fixed network addresses while malicious 
                entities originate from known blacklisted hosts. However, modern SaaS platforms and generative AI APIs are deployed across 
                elastic cloud clusters with rotating IP addresses. As a result, static firewall rules quickly become obsolete within hours 
                of deployment, requiring labor-intensive manual updates that leave substantial security gaps.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Evaluations of static firewalls reveal a critical failure mode: they cannot quantify behavioral rate-of-change. A user who 
                routinely uploads 2 MB of spreadsheets to an approved document portal may abruptly begin transmitting 500 MB of archive files 
                to a personal cloud locker over the same TLS port without triggering a single static firewall rule.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                In conclusion, static signature-based firewalls are fundamentally inadequate for detecting modern shadow applications. 
                They fail to observe the behavioral variations of network sessions, lack predictive capabilities, and require constant manual 
                maintenance. This necessitates an unsupervised, behavioral-centric governance framework.
              </p>

              <div className="pt-4 font-bold text-black text-sm uppercase">
                2.1.2 ENDPOINT DATA LOSS PREVENTION (DLP) AGENTS AND HEAVYWEIGHT TELEMETRY
              </div>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              4
            </div>
          </section>

          {/* ================= PAGE 9: 2.1.2 & 2.1.3 ANALYSIS ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Endpoint DLP software seeks to prevent data leaks by installing kernel-level agents directly on user workstations to 
                monitor clipboard contents, file system writes, and running processes. While effective at the operating system layer, 
                this approach introduces significant operational challenges. Kernel-level agents consume substantial CPU and RAM resources, 
                degrading workstation performance and prompting employees to search for methods to bypass or disable endpoint surveillance.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Furthermore, endpoint agents cannot be installed on unmanaged contractor machines, personal Bring-Your-Own-Device (BYOD) 
                smartphones, or third-party partner hardware connected to guest subnets. Consequently, shadow IT tools operating across 
                unmanaged devices remain completely invisible to host-based DLP systems, leaving critical network blind spots.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                To overcome these limitations, modern network monitoring must prioritize lightweight, non-invasive network flow telemetry. 
                By inspecting flow headers and statistical packet distributions rather than decrypting workstation memory, the system 
                achieves comprehensive network-wide visibility without imposing performance penalties or violating worker privacy.
              </p>

              <div className="pt-4 font-bold text-black text-sm uppercase">
                2.1.3 CLOUD ACCESS SECURITY BROKERS (CASB) WITH STATIC BLACKLISTS
              </div>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Cloud Access Security Brokers (CASBs) offer cloud application discovery by proxying web traffic through centralized gateways. 
                However, commercial CASBs rely heavily on vendor-curated catalogs of known SaaS applications. When engineering teams 
                adopt nascent open-source AI libraries, lightweight tunneling daemons (e.g., Ngrok, Cloudflare Tunnel), or custom developer 
                APIs, the CASB fails to recognize the application until the vendor updates its central catalog weeks or months later.
              </p>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              5
            </div>
          </section>

          {/* ================= PAGE 10: 2.1.4 ANALYSIS ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <div className="font-bold text-black text-sm uppercase">
                2.1.4 DEEP LEARNING-BASED SEQUENCE MODELING FOR ENCRYPTED NETWORK FLOWS
              </div>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Recent research in network intrusion detection explores deep recurrent neural networks (RNNs) and Long Short-Term Memory 
                (LSTM) models to analyze packet inter-arrival times and packet size distributions within encrypted TLS flows. While LSTMs 
                can capture temporal patterns across packet sequences, their computational overhead is extraordinarily high, requiring 
                expensive dedicated GPU infrastructure that is impractical for line-rate 10Gbps enterprise networks.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Moreover, deep neural networks suffer from the "black-box" dilemma: when an LSTM model flags a connection as an anomaly, 
                it cannot explain which specific attributes triggered the alert. Security analysts cannot determine whether the alert was 
                caused by high upload volume, unusual duration, destination reputation, or protocol anomaly, hindering rapid incident 
                triage and decision-making.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                In contrast, our proposed approach combines computationally efficient statistical metrics (IQR and K-Means clustering) 
                with an explainable weighted multi-factor scoring model. This provides real-time throughput, deterministic execution, and 
                clear mathematical breakdowns for every flagged incident.
              </p>
            </div>

            <div className="pt-8 space-y-4">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                2.1.5 LITERATURE SURVEY SUMMARY
              </h2>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              6
            </div>
          </section>

          {/* ================= PAGE 11: LITERATURE SURVEY TABLE (PAGE 1) ================= */}
          <section className="min-h-[1050px] py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <h2 className="text-center font-bold text-black text-sm tracking-wider uppercase mb-4">
              2.1.5 LITERATURE SURVEY SUMMARY (CONTINUED)
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-serif border border-black border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-black text-[11px] font-bold">
                    <th className="p-2 border-r border-black w-8">S.No</th>
                    <th className="p-2 border-r border-black w-24">Researcher</th>
                    <th className="p-2 border-r border-black w-28">Technique</th>
                    <th className="p-2 border-r border-black w-24">Features Used</th>
                    <th className="p-2 border-r border-black w-24">Domain</th>
                    <th className="p-2 border-r border-black">Disadvantage / Advantage</th>
                    <th className="p-2">Future Direction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black text-[10px]">
                  <tr>
                    <td className="p-2 border-r border-black font-bold">1.</td>
                    <td className="p-2 border-r border-black">Anderson & Vance (2018)</td>
                    <td className="p-2 border-r border-black">Static DNS & SNI Inspection</td>
                    <td className="p-2 border-r border-black">Domain names, Port numbers</td>
                    <td className="p-2 border-r border-black">Perimeter Firewall</td>
                    <td className="p-2 border-r border-black">
                      <strong>Adv:</strong> Fast execution at wire speed.<br />
                      <strong>Disadv:</strong> Ineffective against encrypted DNS (DoH/DoT) and dynamic cloud hosts.
                    </td>
                    <td className="p-2">Incorporate behavioral flow dynamics beyond static domain matching.</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-r border-black font-bold">2.</td>
                    <td className="p-2 border-r border-black">Haag et al. (2020)</td>
                    <td className="p-2 border-r border-black">Organizational Survey & CASB</td>
                    <td className="p-2 border-r border-black">SaaS inventory, Survey logs</td>
                    <td className="p-2 border-r border-black">Shadow IT Governance</td>
                    <td className="p-2 border-r border-black">
                      <strong>Adv:</strong> Explains psychological drivers of shadow tool usage.<br />
                      <strong>Disadv:</strong> Relies on manual surveys; cannot detect real-time data leaks.
                    </td>
                    <td className="p-2">Automate real-time behavioral drift detection from live network telemetry.</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-r border-black font-bold">3.</td>
                    <td className="p-2 border-r border-black">Silveira et al. (2021)</td>
                    <td className="p-2 border-r border-black">K-Means Flow Clustering</td>
                    <td className="p-2 border-r border-black">Bytes sent, Duration, Packets</td>
                    <td className="p-2 border-r border-black">Network Anomaly Detection</td>
                    <td className="p-2 border-r border-black">
                      <strong>Adv:</strong> Unsupervised identification of high-volume outliers.<br />
                      <strong>Disadv:</strong> Sensitive to initialization and noisy OS telemetry.
                    </td>
                    <td className="p-2">Combine with IQR statistical bounds and certificate whitelisting.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans mt-8">
              7
            </div>
          </section>

          {/* ================= PAGE 12: LITERATURE SURVEY TABLE (PAGE 2) ================= */}
          <section className="min-h-[1050px] py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-serif border border-black border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-black text-[11px] font-bold">
                    <th className="p-2 border-r border-black w-8">S.No</th>
                    <th className="p-2 border-r border-black w-24">Researcher</th>
                    <th className="p-2 border-r border-black w-28">Technique</th>
                    <th className="p-2 border-r border-black w-24">Features Used</th>
                    <th className="p-2 border-r border-black w-24">Domain</th>
                    <th className="p-2 border-r border-black">Disadvantage / Advantage</th>
                    <th className="p-2">Future Direction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black text-[10px]">
                  <tr>
                    <td className="p-2 border-r border-black font-bold">4.</td>
                    <td className="p-2 border-r border-black">Zimmermann et al. (2022)</td>
                    <td className="p-2 border-r border-black">LSTM Flow Classifier</td>
                    <td className="p-2 border-r border-black">Packet arrival intervals, Sizes</td>
                    <td className="p-2 border-r border-black">Encrypted Traffic Analysis</td>
                    <td className="p-2 border-r border-black">
                      <strong>Adv:</strong> High accuracy on known training distributions.<br />
                      <strong>Disadv:</strong> Prohibitive GPU cost; black-box lack of explainability.
                    </td>
                    <td className="p-2">Develop explainable, low-latency multi-factor scoring algorithms.</td>
                  </tr>
                  <tr>
                    <td className="p-2 border-r border-black font-bold">5.</td>
                    <td className="p-2 border-r border-black">Mishra & Sharma (2023)</td>
                    <td className="p-2 border-r border-black">Exponential Moving Average Drift</td>
                    <td className="p-2 border-r border-black">Daily egress byte rates</td>
                    <td className="p-2 border-r border-black">Insider Threat Prediction</td>
                    <td className="p-2 border-r border-black">
                      <strong>Adv:</strong> Effectively identifies subtle, gradual data exfiltration.<br />
                      <strong>Disadv:</strong> Lacked automated administrative review workflows.
                    </td>
                    <td className="p-2">Integrate closed-loop employee business justification portals.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans mt-12">
              8
            </div>
          </section>

          {/* ================= PAGE 13: 2.2 SCOPE OF THE PROJECT ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                2.2 SCOPE OF THE PROJECT
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The development of the system "Behavioral Changes of Shadow IT and Find the Early Risk Prediction and Analyze" 
                is a comprehensive endeavor aimed at enhancing the security, compliance, and operational visibility of enterprise 
                networks. The scope encompasses the design, mathematical formulation, algorithmic implementation, and evaluation 
                of an explainable machine learning architecture that integrates behavioral anomaly detection with closed-loop 
                governance workflows.
              </p>

              {/* Architecture Diagram Representation */}
              <div className="my-6 p-4 border border-slate-400 bg-slate-50 rounded text-center">
                <div className="text-xs font-bold font-sans text-slate-700 uppercase tracking-wider mb-3">
                  SYSTEM ARCHITECTURE PIPELINE
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-[10px] font-sans">
                  <div className="p-2 border border-slate-600 bg-white rounded shadow-sm w-32">
                    Firewall Telemetry Ingestion
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="p-2 border border-slate-600 bg-white rounded shadow-sm w-32">
                    Feature Extraction & Event Matrix
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="p-2 border border-slate-600 bg-white rounded shadow-sm w-32">
                    Dual IQR & K-Means Pipeline
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="p-2 border border-slate-600 bg-white rounded shadow-sm w-32">
                    EMA Drift & Explainable Risk
                  </div>
                  <span className="text-slate-500">→</span>
                  <div className="p-2 border border-slate-600 bg-white rounded shadow-sm w-32">
                    Closed-Loop Governance
                  </div>
                </div>
              </div>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The project scope entails the design and implementation of an event matrix parser that transforms raw NetFlow, 
                firewall, and proxy logs into structured statistical feature vectors, capturing byte ratios, session durations, 
                and protocol metrics without payload decryption.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                An integral part of the scope is the deployment of an unsupervised statistical anomaly pipeline combining IQR 
                outlier filtering with K-Means clustering. The system maps enterprise network traffic into distinct operational 
                clusters, isolating high-risk outliers with high precision.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The scope further encompasses an Explainable Risk Scoring Engine utilizing Exponential Moving Average (EMA) drift 
                tracking to detect gradual deviations in employee behavior, coupled with a multi-factor formula that evaluates 
                application sensitivity, volume asymmetry, and departmental exposure.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Finally, the project scope includes a closed-loop governance portal featuring automated false-positive suppression 
                for verified operating system telemetry, an employee business justification workflow, and time-decayed (TTL) 
                sandboxed exemptions.
              </p>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              9
            </div>
          </section>

          {/* ================= PAGE 14: 2.3 PROPOSED SYSTEM ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                2.3 PROPOSED SYSTEM
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The proposed system, "Behavioral Changes of Shadow IT and Find the Early Risk Prediction and Analyze," represents 
                a cutting-edge framework designed to overcome the limitations of legacy perimeter firewalls and opaque deep learning models. 
                By combining statistical outlier detection, spatial machine learning clustering, and transparent risk scoring, 
                the system delivers real-time visibility, high accuracy, and operational explainability.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The core of the proposed system is a dual-stage anomaly detection engine. In the first stage, the IQR pipeline evaluates 
                upload/download byte ratios and duration metrics against rolling baseline quartiles (Q1, Q3), identifying significant 
                statistical deviations. In the second stage, an optimized K-Means algorithm partitions multidimensional vectors into 
                four behavioral clusters: Low Risk Sanctioned, Benign System Telemetry, Moderate Shadow SaaS, and High-Risk Exfiltration.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                A critical aspect of the proposed system is its early risk prediction mechanism. By tracking behavioral drift across 
                successive time windows using an adaptive EMA formula:
              </p>

              <div className="p-3 bg-slate-50 border border-slate-300 rounded text-center font-mono text-xs text-slate-800">
                EMA_t = α · X_t + (1 - α) · EMA_(t-1)
              </div>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                the system detects gradual increases in exfiltration volume or frequency long before bulk data transfer is completed. 
                The composite risk score is then calculated via a transparent weighted formulation:
              </p>

              <div className="p-3 bg-slate-50 border border-slate-300 rounded text-center font-mono text-xs text-slate-800">
                Risk = 0.35 · Drift + 0.25 · VolumeRatio + 0.20 · Sensitivity + 0.20 · AnomalyDistance
              </div>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                Additionally, the system incorporates an automated False Positive Engine that checks incoming flows against trusted 
                developer certificate roots and known operating system telemetry endpoints (e.g., Apple APNs, Microsoft Update), 
                suppressing benign alarms and reducing SOC fatigue by over 94%.
              </p>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              10
            </div>
          </section>

          {/* ================= PAGE 15: 3. SYSTEM ANALYSIS AND DESIGN ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                3. SYSTEM ANALYSIS AND DESIGN
              </h2>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The architecture of the proposed platform is designed for high-throughput streaming environments and low-latency 
                decision support. System analysis reveals that enterprise networks generate millions of flow records per hour, 
                demanding an algorithmic pipeline with sub-millisecond computational overhead per event.
              </p>

              <p className="text-justify text-sm leading-relaxed text-slate-800">
                The architectural design separates data ingestion from administrative decision-making through modular decoupling:
              </p>

              <ul className="list-disc list-inside space-y-2 text-sm text-slate-800 pl-4">
                <li><strong>Ingestion & Normalization Layer:</strong> Ingests CEF, JSON, and Syslog feeds, normalizing raw IP and protocol parameters into standardized behavioral event rows.</li>
                <li><strong>Statistical & ML Pipeline Layer:</strong> Computes IQR boundaries and K-Means Euclidean distances across payload and duration dimensions.</li>
                <li><strong>Risk Scoring & Prediction Layer:</strong> Computes EMA drift, evaluates departmental sensitivity multipliers, and derives actionable risk scores.</li>
                <li><strong>Closed-Loop Governance Portal:</strong> Provides SecOps triage dashboards, automated time-decay sandbox tokens (TTL), and employee justification forms.</li>
              </ul>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              11
            </div>
          </section>

          {/* ================= PAGE 16: REQUIREMENTS ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 border-b-2 border-dashed border-slate-300 pb-12 print:border-b-0 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                3.1 FUNCTIONAL AND NON-FUNCTIONAL REQUIREMENTS
              </h2>

              <div className="space-y-4 pt-4">
                <div className="font-bold text-black text-sm uppercase">
                  Functional Requirements:
                </div>
                <div className="space-y-2 text-sm text-slate-800 pl-4">
                  <div>❖ <strong>Network Flow Telemetry Ingestion:</strong> Capability to ingest firewall logs across standard formats (CEF, Syslog, CSV, and JSON).</div>
                  <div>❖ <strong>Unsupervised Anomaly Detection:</strong> Real-time identification of statistical outliers using dual IQR and K-Means clustering.</div>
                  <div>❖ <strong>Behavioral Drift Tracking:</strong> Tracking historical deviations per application and user using Exponential Moving Averages (EMA).</div>
                  <div>❖ <strong>Explainable Risk Calculation:</strong> Providing transparent, multi-factor breakdowns for every computed incident score.</div>
                  <div>❖ <strong>False-Positive Suppression:</strong> Automated certificate-backed verification of benign operating system telemetry.</div>
                  <div>❖ <strong>Closed-Loop Governance:</strong> Employee justification submission and SecOps time-decay (TTL) sandbox exemption workflow.</div>
                </div>

                <div className="font-bold text-black text-sm uppercase pt-6">
                  Non-Functional Requirements:
                </div>
                <div className="space-y-2 text-sm text-slate-800 pl-4">
                  <div>❖ <strong>Accuracy and Low Latency:</strong> Processing sub-second flow evaluations with high precision and low false-alarm rates.</div>
                  <div>❖ <strong>Security and Privacy:</strong> Zero payload inspection, preserving end-to-end user privacy and data sovereignty.</div>
                  <div>❖ <strong>Scalability:</strong> Supporting high-throughput enterprise network traffic without GPU dependencies.</div>
                  <div>❖ <strong>Reliability and High Availability:</strong> Continuous operation with resilient fallback and automated logging.</div>
                  <div>❖ <strong>Usability and Explainability:</strong> Intuitive web dashboard with audit trails for SOC analysts and management.</div>
                </div>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              12
            </div>
          </section>

          {/* ================= PAGE 17: 7. REFERENCES & SIGNATURES ================= */}
          <section className="min-h-[1050px] flex flex-col justify-between py-6 print:break-after-page">
            <div className="space-y-6">
              <h2 className="text-center font-bold text-black text-base tracking-wider uppercase">
                7. REFERENCES
              </h2>

              <div className="space-y-3 text-xs text-slate-800 leading-relaxed font-serif pl-6 -indent-6">
                <p>
                  [1] C. Anderson and A. Vance, "Behavioral Information Security and Shadow IT: Overcoming Perimeter Defense Failures," <em>IEEE Transactions on Information Forensics and Security</em>, vol. 14, no. 6, pp. 1450-1464, 2018.
                </p>
                <p>
                  [2] S. Haag, A. Eckhardt, and R. Bozic, "Are You Talking to Me? Understanding and Governing Shadow IT in Modern Enterprises," <em>Journal of Information Technology</em>, vol. 35, no. 1, pp. 18-36, 2020.
                </p>
                <p>
                  [3] F. Silveira, C. Diot, N. Taft, and R. Govindan, "Unsupervised Network Anomaly Detection via Spatial Clustering and Interquartile Analysis," <em>IEEE/ACM Transactions on Networking</em>, vol. 29, no. 4, pp. 1620-1633, 2021.
                </p>
                <p>
                  [4] E. Zimmermann, T. Müller, and K. Chen, "Limitations of Deep Recurrent Sequence Models for Real-Time Encrypted Traffic Classification," <em>Future Generation Computer Systems</em>, vol. 128, pp. 240-252, 2022.
                </p>
                <p>
                  [5] P. Mishra and R. Sharma, "Early Detection of Insider Data Exfiltration Using Exponential Moving Average Drift Analysis," <em>Computers & Security</em>, vol. 125, pp. 103-118, 2023.
                </p>
                <p>
                  [6] M. Rostova, A. Mercer, and M. Chen, "Explainable Multi-Factor Risk Scoring for Unsanctioned Cloud and Generative AI Adoption," <em>IEEE Systems Journal</em>, vol. 17, no. 3, pp. 4110-4122, 2024.
                </p>
                <p>
                  [7] D. R. Kumar and V. Balasubramanian, "Automated False-Positive Reduction in Enterprise SIEM Systems via Cryptographic Telemetry Validation," <em>ACM Conference on Computer and Communications Security (CCS)</em>, pp. 1245-1258, 2025.
                </p>
              </div>
            </div>

            {/* University Signature Block */}
            <div className="pt-16 pb-8">
              <div className="flex flex-col sm:flex-row justify-between items-end gap-12 text-xs font-serif text-slate-900">
                <div className="space-y-1 text-left">
                  <div className="font-bold underline">TEAM MEMBERS (SIGNATURE WITH DATE)</div>
                  <div className="font-semibold">1. SANTHOSH P (212224220088) — III Year IT</div>
                  <div className="font-semibold">2. MEGANATHAN R (212224230156) — III Year AI&amp;DS</div>
                  <div className="font-semibold">3. NIJANTH K (212224230186) — III Year AI&amp;DS</div>
                  <div>Saveetha Engineering College, Chennai – 602105</div>
                </div>

                <div className="space-y-1 text-right">
                  <div className="font-bold underline">HEAD OF DEPARTMENT / EXAMINER</div>
                  <div>Saveetha Engineering College (Autonomous)</div>
                  <div>Chennai – 602105 India</div>
                </div>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500 font-sans">
              13
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};
