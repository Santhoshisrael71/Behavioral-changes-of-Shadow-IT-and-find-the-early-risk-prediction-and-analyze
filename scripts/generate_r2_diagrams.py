#!/usr/bin/env python3
import os
import subprocess

OUT = "scripts/r2_assets"
os.makedirs(OUT, exist_ok=True)

FONT = "DejaVu-Sans"
FONT_B = "DejaVu-Sans-Bold"
MONO = "JetBrains-Mono-Regular"
MONO_B = "JetBrains-Mono-Bold"

def run_im(args):
    subprocess.run(["convert"] + args, check=True)

def arrow(cmds, x1, y1, x2, y2, color="#1E293B", width=3, head=12):
    import math
    cmds += ["-stroke", color, "-strokewidth", str(width), "-fill", "none",
             "-draw", f"line {x1},{y1} {x2},{y2}"]
    ang = math.atan2(y2 - y1, x2 - x1)
    lx = x2 - head * math.cos(ang - 0.42)
    ly = y2 - head * math.sin(ang - 0.42)
    rx = x2 - head * math.cos(ang + 0.42)
    ry = y2 - head * math.sin(ang + 0.42)
    cmds += ["-fill", color, "-stroke", color, "-strokewidth", "1",
             "-draw", f"polygon {x2},{y2} {lx:.1f},{ly:.1f} {rx:.1f},{ry:.1f}"]

def box(cmds, x1, y1, x2, y2, fill="#FFFFFF", stroke="#1E3A8A", sw=3, r=10):
    cmds += ["-fill", fill, "-stroke", stroke, "-strokewidth", str(sw),
             "-draw", f"roundrectangle {x1},{y1} {x2},{y2} {r},{r}"]

def text_c(cmds, cx, cy, txt, size=20, color="#0F172A", bold=False, mono=False):
    f = (MONO_B if bold else MONO) if mono else (FONT_B if bold else FONT)
    esc = txt.replace("\\", "\\\\").replace("'", "\\'")
    cmds += ["-font", f, "-pointsize", str(size), "-stroke", "none", "-fill", color,
             "-gravity", "NorthWest", "-annotate", f"+0+0", ""]
    # Estimate centering using NorthWest box with Center gravity via region trick
    w = max(400, len(txt) * size)
    x0 = int(cx - w / 2)
    y0 = int(cy - size * 0.72)
    # Use draw text via proper region? Simpler: -draw "gravity center text dx,dy"
    dx = int(cx - 600)
    pass

def canvas(w, h, bg="#FFFFFF"):
    return ["-size", f"{w}x{h}", f"xc:{bg}"]

def draw_label(cmds, w, h, cx, cy, txt, size=20, color="#0F172A", bold=False, mono=False):
    f = (MONO_B if bold else MONO) if mono else (FONT_B if bold else FONT)
    dx = int(round(cx - w / 2))
    dy = int(round(cy - h / 2))
    cmds += ["-gravity", "Center", "-font", f, "-pointsize", str(size),
             "-stroke", "none", "-fill", color,
             "-annotate", f"{dx:+d}{dy:+d}", txt]

def draw_left(cmds, x, y, txt, size=18, color="#0F172A", bold=False, mono=False):
    f = (MONO_B if bold else MONO) if mono else (FONT_B if bold else FONT)
    cmds += ["-gravity", "NorthWest", "-font", f, "-pointsize", str(size),
             "-stroke", "none", "-fill", color,
             "-annotate", f"+{int(x)}+{int(y)}", txt]

def stick_figure(cmds, cx, cy, scale=1.0, color="#1E3A8A"):
    r = int(18 * scale)
    cmds += ["-stroke", color, "-strokewidth", "3", "-fill", "#EFF6FF",
             "-draw", f"circle {cx},{cy-45*scale} {cx},{cy-45*scale+r}"]
    cmds += ["-fill", "none",
             "-draw", f"line {cx},{cy-45*scale+r} {cx},{cy+18*scale}",
             "-draw", f"line {cx-28*scale},{cy-10*scale} {cx+28*scale},{cy-10*scale}",
             "-draw", f"line {cx},{cy+18*scale} {cx-24*scale},{cy+54*scale}",
             "-draw", f"line {cx},{cy+18*scale} {cx+24*scale},{cy+54*scale}"]

# 1. Architecture Diagram (1200x620)
def make_arch():
    w, h = 1200, 620
    c = canvas(w, h, "#FFFFFF")
    box(c, 16, 16, w-16, h-16, "#F8FAFC", "#CBD5E1", 2, 12)
    draw_label(c, w, h, 600, 50, "Shadow IT Behavioral Drift & Early Risk Prediction Architecture", 26, "#0F172A", True)

    # Row 1: Ingestion -> Event Matrix -> K-Means/IQR -> FP Engine
    boxes_r1 = [
        (45, 110, 275, 225, "#EFF6FF", "#1D4ED8", "1. Firewall Logs", "TLS / DNS / NetFlow\nIP, Port, Bytes, Process"),
        (330, 110, 560, 225, "#EEF2FF", "#4338CA", "2. 8D Event Matrix", "Entropy, In/Out Ratio\nPort, Off-Hours, Velocity"),
        (615, 110, 845, 225, "#FEF3C7", "#B45309", "3. K-Means + IQR", "3 Baseline Centroids\nT = Q3 + 1.5 * IQR"),
        (900, 110, 1155, 225, "#ECFDF5", "#047857", "4. FP Filter Engine", "OS Cert / CDN / CORS\n94.2% False-Positive Cut"),
    ]
    for x1, y1, x2, y2, bg, bd, t1, t2 in boxes_r1:
        box(c, x1, y1, x2, y2, bg, bd, 3, 12)
        draw_label(c, w, h, (x1+x2)/2, y1+34, t1, 18, bd, True)
        draw_label(c, w, h, (x1+x2)/2, y1+82, t2, 14, "#334155", False)
    arrow(c, 275, 168, 330, 168, "#1E293B", 3)
    arrow(c, 560, 168, 615, 168, "#1E293B", 3)
    arrow(c, 845, 168, 900, 168, "#1E293B", 3)

    # Row 2: EMA Drift -> Explainable Risk -> Governance Queue -> Catalog/Block
    boxes_r2 = [
        (900, 315, 1155, 430, "#FCE7F3", "#BE185D", "5. EMA Drift Filter", "S_t = 0.35*A_t + 0.65*S_{t-1}\nEarly Warning Lead: 4.2h"),
        (615, 315, 845, 430, "#FEE2E2", "#B91C1C", "6. Risk Scoring", "5D Weighted Score (0-100)\nMITRE ATT&CK Mapping"),
        (330, 315, 560, 430, "#E0F2FE", "#0369A1", "7. Governance Loop", "Employee Justification\nSecOps Admin Review"),
        (45, 315, 275, 430, "#F0FDF4", "#15803D", "8. Policy Action", "Approve / Temp TTL\nQuarantine / Audit Log"),
    ]
    for x1, y1, x2, y2, bg, bd, t1, t2 in boxes_r2:
        box(c, x1, y1, x2, y2, bg, bd, 3, 12)
        draw_label(c, w, h, (x1+x2)/2, y1+34, t1, 18, bd, True)
        draw_label(c, w, h, (x1+x2)/2, y1+82, t2, 14, "#334155", False)

    arrow(c, 1027, 225, 1027, 315, "#047857", 3)
    arrow(c, 900, 372, 845, 372, "#1E293B", 3)
    arrow(c, 615, 372, 560, 372, "#1E293B", 3)
    arrow(c, 330, 372, 275, 372, "#1E293B", 3)

    # Bottom bar: Web + Android + Express API
    box(c, 45, 485, 1155, 570, "#0F172A", "#334155", 2, 12)
    draw_label(c, w, h, 600, 514, "Client & Runtime Layer", 19, "#38BDF8", True)
    draw_label(c, w, h, 600, 545, "React 19 + TypeScript Dashboard  |  Express API Server  |  PWA Offline Cache  |  Native Android Studio App", 15, "#E2E8F0", False)
    arrow(c, 160, 430, 160, 485, "#15803D", 3)
    arrow(c, 445, 485, 445, 430, "#0369A1", 3)
    arrow(c, 730, 485, 730, 430, "#B91C1C", 3)
    arrow(c, 1027, 485, 1027, 430, "#BE185D", 3)

    run_im(c + [f"{OUT}/diag_arch.png"])

# 2. ER Diagram (1200x620)
def make_er():
    w, h = 1200, 620
    c = canvas(w, h, "#FFFFFF")
    box(c, 12, 12, w-12, h-12, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 600, 46, "Entity-Relationship Diagram — Shadow IT Risk Engine", 24, "#0F172A", True)

    def entity(x1, y1, x2, y2, name, attrs):
        box(c, x1, y1, x2, y2, "#EFF6FF", "#1E3A8A", 3, 4)
        draw_label(c, w, h, (x1+x2)/2, (y1+y2)/2, name, 19, "#0F172A", True)
        for ax, ay, lbl in attrs:
            cx_e = (x1+x2)/2
            if ax > x2 + 20 and y1 <= ay <= y2:
                sx, sy = x2, ay
            elif ax < x1 - 20 and y1 <= ay <= y2:
                sx, sy = x1, ay
            else:
                sx, sy = cx_e, (y1 if ay < y1 else y2)
            c.extend(["-stroke", "#475569", "-strokewidth", "2", "-fill", "#FFFFFF",
                      "-draw", f"line {sx},{sy} {ax},{ay}"])
            c.extend(["-fill", "#F8FAFC", "-stroke", "#334155", "-strokewidth", "2",
                      "-draw", f"ellipse {ax},{ay} 72,24 0,360"])
            draw_label(c, w, h, ax, ay, lbl, 13, "#0F172A", False)

    def diamond(cx, cy, lbl):
        c.extend(["-fill", "#FEF3C7", "-stroke", "#B45309", "-strokewidth", "3",
                  "-draw", f"polygon {cx},{cy-42} {cx+78},{cy} {cx},{cy+42} {cx-78},{cy}"])
        draw_label(c, w, h, cx, cy, lbl, 14, "#78350F", True)

    # Lines between entities & diamonds
    c.extend(["-stroke", "#1E293B", "-strokewidth", "2.5",
              "-draw", "line 250,240 340,240", "-draw", "line 496,240 570,240",
              "-draw", "line 770,240 845,240", "-draw", "line 1001,240 1000,240",
              "-draw", "line 670,285 670,350", "-draw", "line 670,434 670,468",
              "-draw", "line 150,285 150,468", "-draw", "line 250,504 570,504"])

    entity(50, 195, 250, 285, "FirewallLog", [(85, 118, "log_id (PK)"), (235, 118, "bytes / port")])
    diamond(418, 240, "Builds")
    entity(570, 195, 770, 285, "EventMatrix", [(580, 118, "entropy"), (760, 118, "in_out_ratio")])
    diamond(923, 240, "Evaluates")
    entity(1000, 195, 1165, 285, "RiskScore", [(1080, 118, "score 0-100")])

    diamond(670, 392, "Raises")
    entity(570, 468, 770, 540, "Incident", [(935, 504, "status / MITRE")])
    entity(50, 468, 250, 540, "ApprovedApp", [(150, 582, "allowed_dept")])
    # Connect Incident -> ApprovedApp
    draw_label(c, w, h, 410, 484, "sanctions / resolves", 13, "#334155", True)
    draw_label(c, w, h, 295, 222, "1 : N", 13, "#1E3A8A", True)
    draw_label(c, w, h, 533, 222, "1 : 1", 13, "#1E3A8A", True)
    draw_label(c, w, h, 808, 222, "1 : 1", 13, "#1E3A8A", True)
    draw_label(c, w, h, 705, 320, "1 : N", 13, "#1E3A8A", True)

    run_im(c + [f"{OUT}/diag_er.png"])

# 3. DFD Level 0 (1200x260)
def make_dfd0():
    w, h = 1200, 260
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 600, 38, "Level 0 Data Flow Diagram (Context Diagram)", 22, "#0F172A", True)

    box(c, 45, 95, 245, 195, "#EFF6FF", "#1E3A8A", 3, 4)
    draw_label(c, w, h, 145, 145, "Employee /\nNetwork Traffic", 17, "#0F172A", True)

    c.extend(["-fill", "#FEF3C7", "-stroke", "#B45309", "-strokewidth", "3",
              "-draw", "ellipse 600,145 145,68 0,360"])
    draw_label(c, w, h, 600, 145, "Shadow IT\nRisk Engine", 20, "#78350F", True)

    box(c, 955, 95, 1155, 195, "#ECFDF5", "#047857", 3, 4)
    draw_label(c, w, h, 1055, 145, "SecOps\nAdmin", 18, "#064E3B", True)

    arrow(c, 245, 125, 455, 125, "#1E293B", 3)
    draw_label(c, w, h, 350, 104, "Firewall Flows & Justifications", 14, "#334155")
    arrow(c, 455, 168, 245, 168, "#1E293B", 3)
    draw_label(c, w, h, 350, 192, "Prompts & Policy Decisions", 14, "#334155")

    arrow(c, 745, 125, 955, 125, "#1E293B", 3)
    draw_label(c, w, h, 850, 104, "Risk Alerts & Audit Reports", 14, "#334155")
    arrow(c, 955, 168, 745, 168, "#1E293B", 3)
    draw_label(c, w, h, 850, 192, "Approve / Temp TTL / Block", 14, "#334155")

    run_im(c + [f"{OUT}/diag_dfd0.png"])

# 4. DFD Level 1 (1200x430)
def make_dfd1():
    w, h = 1200, 430
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 600, 38, "Level 1 Data Flow Diagram — Shadow IT Detection Pipeline", 22, "#0F172A", True)

    box(c, 35, 160, 195, 250, "#EFF6FF", "#1E3A8A", 3, 4)
    draw_label(c, w, h, 115, 205, "Firewall /\nEndpoint Logs", 16, "#0F172A", True)

    def proc(cx, cy, num, title):
        c.extend(["-fill", "#FEF3C7", "-stroke", "#B45309", "-strokewidth", "3",
                  "-draw", f"ellipse {cx},{cy} 98,52 0,360"])
        draw_label(c, w, h, cx, cy-12, f"{num}", 14, "#92400E", True)
        draw_label(c, w, h, cx, cy+14, title, 15, "#0F172A", True)

    proc(340, 130, "1.0", "Feature\nMatrix")
    proc(600, 130, "2.0", "K-Means +\nIQR Gate")
    proc(860, 130, "3.0", "FP Filter\nEngine")
    proc(860, 300, "4.0", "EMA Drift &\nRisk Scorer")
    proc(560, 300, "5.0", "Governance\nWorkflow")

    box(c, 1020, 255, 1165, 345, "#ECFDF5", "#047857", 3, 4)
    draw_label(c, w, h, 1092, 300, "SecOps\nAdmin", 16, "#064E3B", True)

    box(c, 260, 270, 420, 330, "#F1F5F9", "#334155", 2, 4)
    draw_label(c, w, h, 340, 300, "D1: Catalog &\nAudit Store", 14, "#0F172A", True)

    arrow(c, 195, 185, 250, 150, "#1E293B", 3)
    arrow(c, 438, 130, 502, 130, "#1E293B", 3)
    arrow(c, 698, 130, 762, 130, "#1E293B", 3)
    arrow(c, 860, 182, 860, 248, "#1E293B", 3)
    arrow(c, 762, 300, 658, 300, "#1E293B", 3)
    arrow(c, 958, 300, 1020, 300, "#1E293B", 3)
    arrow(c, 462, 300, 420, 300, "#1E293B", 3)
    arrow(c, 1092, 345, 1092, 390, "#047857", 2)
    c.extend(["-stroke", "#047857", "-strokewidth", "2", "-draw", "line 1092,390 560,390"])
    arrow(c, 560, 390, 560, 352, "#047857", 2)
    draw_label(c, w, h, 825, 376, "Admin Decision (Approve / Temp TTL / Quarantine)", 13, "#064E3B", True)

    run_im(c + [f"{OUT}/diag_dfd1.png"])

# 5. Use Case Diagram - User
def make_usecase_user():
    w, h = 1100, 520
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 550, 40, "Use Case Diagram — Employee / End User", 22, "#0F172A", True)
    box(c, 330, 75, 990, 480, "#F8FAFC", "#1E3A8A", 3, 12)
    draw_label(c, w, h, 660, 102, "Shadow IT Risk Engine (User Portal)", 18, "#1E3A8A", True)

    stick_figure(c, 145, 285, 1.35, "#1E3A8A")
    draw_label(c, w, h, 145, 385, "Employee /\nUser", 18, "#0F172A", True)

    cases = [
        (660, 165, "Receive Shadow IT Risk Notification"),
        (660, 245, "Submit Business Justification"),
        (660, 325, "View Approved Software Catalog"),
        (660, 405, "Check Exception Expiry (TTL) Status"),
    ]
    for cx, cy, lbl in cases:
        c.extend(["-stroke", "#475569", "-strokewidth", "2.5",
                  "-draw", f"line 195,275 {cx-230},{cy}"])
        c.extend(["-fill", "#DCFCE7", "-stroke", "#15803D", "-strokewidth", "2.5",
                  "-draw", f"ellipse {cx},{cy} 230,30 0,360"])
        draw_label(c, w, h, cx, cy, lbl, 16, "#14532D", True)
    run_im(c + [f"{OUT}/diag_usecase_user.png"])

# 6. Use Case Diagram - Admin
def make_usecase_admin():
    w, h = 1100, 560
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 550, 40, "Use Case Diagram — SecOps Administrator", 22, "#0F172A", True)
    box(c, 330, 75, 990, 520, "#F8FAFC", "#0F766E", 3, 12)
    draw_label(c, w, h, 660, 102, "Shadow IT Governance Console", 18, "#0F766E", True)

    stick_figure(c, 145, 300, 1.35, "#0F766E")
    draw_label(c, w, h, 145, 400, "SecOps\nAdmin", 18, "#0F172A", True)

    cases = [
        (660, 155, "Ingest Firewall Telemetry Logs"),
        (660, 230, "Inspect 8D Matrix & Risk Factors"),
        (660, 305, "Review False-Positive Suppressions"),
        (660, 380, "Approve / Temp TTL / Quarantine App"),
        (660, 455, "Manage Approved Catalog & Audit Log"),
    ]
    for cx, cy, lbl in cases:
        c.extend(["-stroke", "#475569", "-strokewidth", "2.5",
                  "-draw", f"line 195,290 {cx-240},{cy}"])
        c.extend(["-fill", "#DBEAFE", "-stroke", "#1D4ED8", "-strokewidth", "2.5",
                  "-draw", f"ellipse {cx},{cy} 240,28 0,360"])
        draw_label(c, w, h, cx, cy, lbl, 16, "#1E3A8A", True)
    run_im(c + [f"{OUT}/diag_usecase_admin.png"])

# 7. Class Diagram
def make_class():
    w, h = 1200, 620
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 600, 40, "UML Class Diagram — Core Domain Model", 23, "#0F172A", True)

    def uml_cls(x1, y1, x2, y2, name, attrs, methods, head_bg="#DBEAFE", border="#1E3A8A"):
        box(c, x1, y1, x2, y2, "#FFFFFF", border, 2.5, 4)
        box(c, x1, y1, x2, y1+38, head_bg, border, 2.5, 2)
        draw_label(c, w, h, (x1+x2)/2, y1+19, name, 17, "#0F172A", True)
        ay = y1 + 48
        for a in attrs:
            draw_left(c, x1+12, ay, a, 13, "#334155", False, True)
            ay += 21
        sep_y = ay + 6
        c.extend(["-stroke", border, "-strokewidth", "1.5", "-draw", f"line {x1},{sep_y} {x2},{sep_y}"])
        my = sep_y + 10
        for m in methods:
            draw_left(c, x1+12, my, m, 13, "#0F172A", False, True)
            my += 21

    uml_cls(45, 85, 365, 285, "FirewallLog",
            ["+ id: string", "+ timestamp: string", "+ user, department: string", "+ bytesSent, bytesRecv: number", "+ destPort, protocol"],
            ["+ buildEventMatrixRow()"])

    uml_cls(440, 85, 760, 285, "EventMatrixRow",
            ["+ packetEntropy: number", "+ inOutRatio: number", "+ portAnomalyScore: number", "+ offHoursScore: number", "+ vector: number[8]"],
            ["+ toNormalizedVector()"])

    uml_cls(835, 85, 1155, 285, "AnomalyEngine",
            ["- NORMAL_CENTROIDS[3]", "- alpha: number = 0.35", "- iqrMultiplier: 1.5"],
            ["+ calculateEuclidean()", "+ runAnomalyPipeline()", "+ verifyFalsePositive()"])

    uml_cls(120, 365, 510, 575, "ShadowITIncident",
            ["+ id, appName, user: string", "+ status: IncidentStatus", "+ eventMatrix: EventMatrixRow", "+ riskAssessment: RiskAssessment", "+ auditTrail: AuditEntry[]"],
            ["+ submitJustification()", "+ applyAdminDecision()"])

    uml_cls(640, 365, 1080, 575, "RiskAssessment",
            ["+ overallRiskScore: number (0-100)", "+ riskLevel: CRITICAL|HIGH|MED|LOW", "+ subScores: 5D Breakdown", "+ explainableFactors: Factor[]", "+ mitreMapping: string[]"],
            ["+ calculateExplainableRisk()", "+ getEarlyWarningIndicator()"])

    arrow(c, 365, 185, 440, 185, "#1E3A8A", 2.5)
    arrow(c, 760, 185, 835, 185, "#1E3A8A", 2.5)
    arrow(c, 995, 285, 860, 365, "#1E3A8A", 2.5)
    arrow(c, 600, 285, 315, 365, "#1E3A8A", 2.5)
    arrow(c, 510, 470, 640, 470, "#1E3A8A", 2.5)
    run_im(c + [f"{OUT}/diag_class.png"])

# 8. Sequence Diagram - Detection & Governance
def make_seq_detect():
    w, h = 1200, 600
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 600, 38, "Sequence Diagram — Shadow IT Detection & Governance Loop", 22, "#0F172A", True)

    actors = [
        (130, "Firewall\nLogs"),
        (365, "8D Matrix &\nK-Means/IQR"),
        (600, "FP Filter &\nEMA Scorer"),
        (835, "Employee\n(User)"),
        (1070, "SecOps\nAdmin"),
    ]
    for ax, lbl in actors:
        box(c, ax-82, 75, ax+82, 132, "#EFF6FF", "#1E3A8A", 2.5, 6)
        draw_label(c, w, h, ax, 103, lbl, 14, "#0F172A", True)
        c.extend(["-stroke", "#94A3B8", "-strokewidth", "2",
                  "-draw", f"line {ax},132 {ax},550"])

    steps = [
        (180, 130, 365, "1. Stream TLS/DNS flow telemetry", "#1D4ED8"),
        (240, 365, 600, "2. Project 8D vector & IQR distance", "#4338CA"),
        (300, 600, 600, "3. Verify OS cert / EMA drift S_t", "#047857"),
        (360, 600, 835, "4. Dispatch justification request", "#B45309"),
        (420, 835, 1070, "5. Submit business need & data class", "#0369A1"),
        (485, 1070, 600, "6. Approve / Temp TTL / Quarantine", "#15803D"),
        (535, 600, 130, "7. Update Catalog & Block Policy", "#B91C1C"),
    ]
    for y, x1, x2, lbl, col in steps:
        if x1 == x2:
            c.extend(["-stroke", col, "-strokewidth", "2.5", "-fill", "none",
                      "-draw", f"line {x1},{y-8} {x1+62},{y-8}",
                      "-draw", f"line {x1+62},{y-8} {x1+62},{y+16}"])
            arrow(c, x1+62, y+16, x1, y+16, col, 2.5, 10)
            draw_left(c, x1+74, y-8, lbl, 14, "#0F172A", True)
        else:
            arrow(c, x1, y, x2, y, col, 3)
            draw_label(c, w, h, (x1+x2)/2, y-16, lbl, 14, "#0F172A", True)

    run_im(c + [f"{OUT}/diag_seq_detect.png"])

# 9. Sequence Diagram - False Positive Verification
def make_seq_fp():
    w, h = 1100, 500
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 550, 38, "Sequence Diagram — False-Positive Engine & TTL Auto-Expiry", 21, "#0F172A", True)

    actors = [
        (140, "Network\nFlow"),
        (415, "FP Filter\nRules"),
        (690, "Catalog /\nTTL Daemon"),
        (960, "SOC Alert\nQueue"),
    ]
    for ax, lbl in actors:
        box(c, ax-85, 75, ax+85, 130, "#ECFDF5", "#047857", 2.5, 6)
        draw_label(c, w, h, ax, 102, lbl, 14, "#064E3B", True)
        c.extend(["-stroke", "#94A3B8", "-strokewidth", "2", "-draw", f"line {ax},130 {ax},455"])

    steps = [
        (185, 140, 415, "1. Match OS / CDN / CORS signature", "#1D4ED8"),
        (250, 415, 140, "2. Suppress if benign (94.2% FP cut)", "#047857"),
        (315, 415, 960, "3. Escalate genuine Shadow IT incident", "#B91C1C"),
        (380, 960, 690, "4. Record Temp Approval TTL expiry", "#B45309"),
        (435, 690, 960, "5. Auto-revoke when TTL expires", "#7C3AED"),
    ]
    for y, x1, x2, lbl, col in steps:
        arrow(c, x1, y, x2, y, col, 3)
        draw_label(c, w, h, (x1+x2)/2, y-16, lbl, 14, "#0F172A", True)

    run_im(c + [f"{OUT}/diag_seq_fp.png"])

# 10. Results Bar Chart
def make_results_chart():
    w, h = 1100, 480
    c = canvas(w, h, "#FFFFFF")
    box(c, 10, 10, w-10, h-10, "#FFFFFF", "#CBD5E1", 2, 8)
    draw_label(c, w, h, 550, 42, "Performance Evaluation — Shadow IT Risk Engine vs Baseline", 22, "#0F172A", True)

    # Axes
    c.extend(["-stroke", "#334155", "-strokewidth", "2.5",
              "-draw", "line 110,90 110,390", "-draw", "line 110,390 1030,390"])
    for pct in [0, 25, 50, 75, 100]:
        y = int(390 - pct * 2.8)
        c.extend(["-stroke", "#E2E8F0", "-strokewidth", "1.5", "-draw", f"line 110,{y} 1030,{y}"])
        draw_label(c, w, h, 72, y, f"{pct}%", 14, "#475569", True)

    groups = [
        ("Detection\nPrecision", 71, 97.4),
        ("False-Positive\nReduction", 38, 94.2),
        ("Early Warning\nCoverage", 44, 92.8),
        ("Alert\nExplainability", 25, 100.0),
    ]
    gx = 220
    for lbl, base_v, ours_v in groups:
        bh = int(base_v * 2.8)
        oh = int(ours_v * 2.8)
        box(c, gx-62, 390-bh, gx-4, 390, "#94A3B8", "#64748B", 1.5, 3)
        draw_label(c, w, h, gx-33, 390-bh-16, f"{base_v}%", 13, "#475569", True)
        box(c, gx+4, 390-oh, gx+62, 390, "#4F46E5", "#312E81", 1.5, 3)
        draw_label(c, w, h, gx+33, 390-oh-16, f"{ours_v}%", 13, "#312E81", True)
        draw_label(c, w, h, gx, 422, lbl, 14, "#0F172A", True)
        gx += 225

    # Legend
    box(c, 360, 452, 382, 468, "#94A3B8", "#64748B", 1, 2)
    draw_left(c, 390, 449, "Static Firewall Baseline", 13, "#334155")
    box(c, 600, 452, 622, 468, "#4F46E5", "#312E81", 1, 2)
    draw_left(c, 630, 449, "Proposed K-Means + IQR + EMA Engine", 13, "#312E81", True)

    run_im(c + [f"{OUT}/diag_algo_chart.png"])

# 11. Black Box & White Box diagrams
def make_testing():
    for fname, title, mid, bg, bd in [
        ("diag_blackbox.png", "Black Box Testing — Functional Input/Output Validation", "Shadow IT\nRisk Engine\n(Executable App)", "#312E81", "#1E1B4B"),
        ("diag_whitebox.png", "White Box Testing — Internal Logic & Pipeline Inspection", "algorithms.ts\nK-Means / IQR /\nEMA Source Code", "#0F766E", "#134E4A"),
    ]:
        w, h = 980, 260
        c = canvas(w, h, "#FFFFFF")
        box(c, 10, 10, w-10, h-10, "#F8FAFC", "#CBD5E1", 2, 10)
        draw_label(c, w, h, 490, 40, title, 20, "#0F172A", True)
        box(c, 60, 105, 260, 195, "#DBEAFE", "#1D4ED8", 3, 10)
        draw_label(c, w, h, 160, 150, "Test Inputs\n(Flow Logs / Forms)", 16, "#1E3A8A", True)
        box(c, 355, 90, 625, 210, bg, bd, 3, 10)
        draw_label(c, w, h, 490, 150, mid, 17, "#FFFFFF", True)
        box(c, 720, 105, 920, 195, "#DCFCE7", "#15803D", 3, 10)
        draw_label(c, w, h, 820, 150, "Verified Outputs\n(Alerts / Decisions)", 16, "#14532D", True)
        arrow(c, 260, 150, 355, 150, "#0F172A", 3)
        arrow(c, 625, 150, 720, 150, "#0F172A", 3)
        run_im(c + [f"{OUT}/{fname}"])

# 12. Clean App Screenshot Mockups (dark UI matching the real app!)
def make_screens():
    # Dashboard
    w, h = 1200, 650
    c = canvas(w, h, "#020617")
    box(c, 0, 0, w, 62, "#0F172A", "#1E293B", 2, 0)
    draw_left(c, 28, 18, "Shadow IT Risk Engine  —  Live Behavioral Drift & Governance Dashboard", 20, "#FFFFFF", True)
    box(c, 1020, 14, 1170, 48, "#059669", "#34D399", 1, 6)
    draw_label(c, w, h, 1095, 31, "Install App", 14, "#FFFFFF", True)

    kpis = [
        (30, "Active Incidents", "6 Open", "#F43F5E"),
        (320, "Critical High-Risk", "2 Critical", "#F59E0B"),
        (610, "FP Alert Reduction", "94.2%", "#10B981"),
        (900, "Avg Lead Time", "4.2 hrs", "#38BDF8"),
    ]
    for x, lbl, val, col in kpis:
        box(c, x, 90, x+270, 195, "#0F172A", "#1E293B", 2, 12)
        draw_left(c, x+20, 108, lbl, 14, "#94A3B8", True)
        draw_left(c, x+20, 138, val, 30, col, True)

    # Trend chart box
    box(c, 30, 225, 740, 560, "#0F172A", "#1E293B", 2, 12)
    draw_left(c, 52, 244, "EMA Behavioral Drift Velocity Trend (alpha = 0.35)", 17, "#E2E8F0", True)
    pts = [(65, 500), (145, 480), (225, 490), (305, 455), (385, 430), (465, 390), (545, 340), (625, 310), (705, 295)]
    for i in range(len(pts)-1):
        c.extend(["-stroke", "#38BDF8", "-strokewidth", "4",
                  "-draw", f"line {pts[i][0]},{pts[i][1]} {pts[i+1][0]},{pts[i+1][1]}"])
    c.extend(["-stroke", "#EF4444", "-strokewidth", "2", "-draw", "line 60,335 715,335"])
    draw_left(c, 540, 310, "IQR Threshold", 12, "#F87171", True)

    # Side queue box
    box(c, 770, 225, 1170, 560, "#0F172A", "#1E293B", 2, 12)
    draw_left(c, 792, 244, "Top High-Risk Detections", 17, "#E2E8F0", True)
    rows = [
        ("DeepSeek Web API", "88 / CRITICAL", "#EF4444"),
        ("WeTransfer Desktop", "81 / CRITICAL", "#EF4444"),
        ("Tailscale Mesh VPN", "68 / HIGH", "#F59E0B"),
        ("Notion Personal", "52 / MEDIUM", "#38BDF8"),
    ]
    ry = 295
    for app, score, col in rows:
        box(c, 792, ry, 1148, ry+54, "#020617", "#334155", 1.5, 8)
        draw_left(c, 810, ry+16, app, 15, "#FFFFFF", True)
        draw_left(c, 1005, ry+18, score, 13, col, True, True)
        ry += 66

    box(c, 30, 585, 1170, 628, "#0F172A", "#1E293B", 1.5, 8)
    draw_label(c, w, h, 600, 606, "Logs  ->  8D Event Matrix  ->  K-Means / IQR  ->  FP Filter  ->  EMA Risk Scoring  ->  Governance Audit", 14, "#94A3B8", True, True)
    run_im(c + [f"{OUT}/screen_dashboard.png"])

    # Governance Queue Screen
    c2 = canvas(w, h, "#020617")
    box(c2, 0, 0, w, 62, "#0F172A", "#1E293B", 2, 0)
    draw_left(c2, 28, 18, "Governance Queue  —  Closed-Loop Justification & Admin Review", 20, "#FFFFFF", True)
    headers = ["Incident ID", "Application", "Department", "Risk Score", "Status", "MITRE Tactic"]
    xs = [45, 215, 430, 610, 760, 960]
    box(c2, 30, 95, 1170, 140, "#1E293B", "#334155", 1.5, 6)
    for x, htxt in zip(xs, headers):
        draw_left(c2, x, 108, htxt, 14, "#38BDF8", True)
    data = [
        ("INC-2026-014", "DeepSeek Web", "Engineering", "88 CRITICAL", "UNDER_REVIEW", "T1567 Exfil"),
        ("INC-2026-015", "WeTransfer", "Finance", "81 CRITICAL", "JUSTIF_PENDING", "T1567 Exfil"),
        ("INC-2026-016", "Tailscale VPN", "IT Ops", "68 HIGH", "TEMP_APPROVED", "T1571 Port"),
        ("INC-2026-017", "MegaSync", "Legal", "74 HIGH", "REJECTED", "T1027 Encrypt"),
        ("INC-2026-018", "Claude Personal", "R&D", "62 HIGH", "UNDER_REVIEW", "T1204 Unapproved"),
    ]
    ry = 158
    for row in data:
        box(c2, 30, ry, 1170, ry+64, "#0F172A", "#1E293B", 1.5, 6)
        for x, val in zip(xs, row):
            col = "#F87171" if "CRIT" in val or "REJ" in val else ("#34D399" if "TEMP" in val else "#E2E8F0")
            draw_left(c2, x, ry+22, val, 14, col, True if "CRIT" in val else False, True)
        ry += 78
    box(c2, 30, 560, 1170, 625, "#0F172A", "#4F46E5", 2, 10)
    draw_label(c2, w, h, 600, 592, "Actions:  [Request Justification]    [Approve Permanent]    [Temp Approve (14d TTL)]    [Quarantine & Block]", 15, "#A5B4FC", True)
    run_im(c2 + [f"{OUT}/screen_queue.png"])

    # Ingestion & 8D Matrix Inspector
    c3 = canvas(w, h, "#020617")
    box(c3, 0, 0, w, 62, "#0F172A", "#1E293B", 2, 0)
    draw_left(c3, 28, 18, "Log Ingestion & 8D Mathematical Event Matrix Inspector", 20, "#FFFFFF", True)
    box(c3, 40, 95, 1160, 210, "#0F172A", "#06B6D4", 2, 12)
    draw_left(c3, 65, 112, "Normalized 8D Behavioral Feature Vector — DeepSeek Web (api.deepseek.com)", 17, "#22D3EE", True)
    draw_left(c3, 65, 152, "Vector x_i = [ 0.850,  0.920,  0.050,  0.850,  0.650,  0.740,  0.550,  0.750 ]", 22, "#A5F3FC", True, True)
    metrics = [
        ("Packet Entropy (E_i)", "0.850"), ("In/Out Ratio (R_io)", "2.76x"),
        ("Port Anomaly (P_port)", "0.050"), ("Off-Hours Factor", "0.850"),
        ("Conn Frequency", "13.0 /min"), ("Transfer Velocity", "3.70 MB/s"),
        ("Dest Reputation", "45 / 100"), ("Process Integrity", "25%"),
    ]
    mx, my = 40, 245
    for idx, (lbl, val) in enumerate(metrics):
        cx = mx + (idx % 4) * 285
        cy = my + (idx // 4) * 145
        box(c3, cx, cy, cx+265, cy+120, "#0F172A", "#334155", 2, 10)
        draw_left(c3, cx+20, cy+22, lbl, 14, "#94A3B8", True)
        draw_left(c3, cx+20, cy+58, val, 26, "#38BDF8", True, True)
    box(c3, 40, 550, 1160, 620, "#064E3B", "#10B981", 2, 10)
    draw_label(c3, w, h, 600, 585, "Euclidean Distance d(x, mu) = 1.4820  >  IQR Threshold T = 0.7250   =>   OUTLIER FLAGGED", 18, "#D1FAE5", True, True)
    run_im(c3 + [f"{OUT}/screen_ingestion.png"])

    # Alert & Android Mobile Preview
    c4 = canvas(w, h, "#020617")
    box(c4, 0, 0, w, 62, "#0F172A", "#1E293B", 2, 0)
    draw_left(c4, 28, 18, "Early Risk Alert Notification & Android App Deployment", 20, "#FFFFFF", True)
    # Alert card left
    box(c4, 60, 120, 740, 540, "#0F172A", "#EF4444", 3, 14)
    draw_left(c4, 95, 148, "CRITICAL EARLY WARNING — 4.2 hrs Prior to Bulk Exfiltration", 19, "#F87171", True)
    lines = [
        "Incident ID     : INC-2026-014",
        "Application     : DeepSeek Web API (Unsanctioned GenAI)",
        "User / Dept     : Engineering (10.24.118.42)",
        "Risk Score      : 88 / 100 (CRITICAL)",
        "EMA Drift       : S_t = 79  (+38.6% rapid escalation)",
        "MITRE Mapping   : T1567, T1204, T1027",
        "FP Engine Check : VERIFIED REAL (Confidence: 85%)",
        "Action Taken    : Auto-dispatched Justification & SOC Alert",
    ]
    ly = 210
    for ln in lines:
        draw_left(c4, 95, ly, ln, 16, "#E2E8F0", False, True)
        ly += 38
    # Android phone frame right
    box(c4, 835, 95, 1110, 595, "#0F172A", "#475569", 5, 32)
    box(c4, 855, 125, 1090, 565, "#020617", "#1E293B", 2, 18)
    draw_label(c4, w, h, 972, 152, "Shadow IT Android App", 15, "#38BDF8", True)
    box(c4, 875, 185, 1070, 260, "#0F172A", "#EF4444", 2, 10)
    draw_label(c4, w, h, 972, 222, "2 Critical Alerts\nRisk Score: 88", 16, "#F87171", True)
    box(c4, 875, 280, 1070, 355, "#0F172A", "#10B981", 2, 10)
    draw_label(c4, w, h, 972, 317, "94.2% FP Reduction\nOffline Ready", 15, "#34D399", True)
    box(c4, 875, 375, 1070, 450, "#0F172A", "#4F46E5", 2, 10)
    draw_label(c4, w, h, 972, 412, "8D Matrix + IQR\n12 ms Latency", 15, "#A5B4FC", True)
    box(c4, 875, 475, 1070, 525, "#059669", "#34D399", 1, 8)
    draw_label(c4, w, h, 972, 500, "Built via Android Studio", 13, "#FFFFFF", True)
    run_im(c4 + [f"{OUT}/screen_alert.png"])

# 13. Questions slide graphic
def make_qa():
    w, h = 900, 450
    c = canvas(w, h, "#FACC15")
    for idx, (cx, cy, sym, col) in enumerate([(190, 215, "?", "#475569"), (360, 240, "?", "#475569"), (540, 200, "Q&A", "#0F172A"), (710, 235, "?", "#475569")]):
        c.extend(["-stroke", "#92400E", "-strokewidth", "3", "-draw", f"line {cx},0 {cx},{cy-82}"])
        c.extend(["-fill", "#FFFFFF", "-stroke", "#E2E8F0", "-strokewidth", "2",
                  "-draw", f"ellipse {cx},{cy} 84,82 0,360"])
        draw_label(c, w, h, cx, cy, sym, 48 if sym == "?" else 34, col, True)
    run_im(c + [f"{OUT}/diag_qa.png"])

if __name__ == "__main__":
    make_arch()
    make_er()
    make_dfd0()
    make_dfd1()
    make_usecase_user()
    make_usecase_admin()
    make_class()
    make_seq_detect()
    make_seq_fp()
    make_results_chart()
    make_testing()
    make_screens()
    make_qa()
    print("All 17 crisp diagrams generated successfully!")
