"""Build the one-page public CV. Requires reportlab; run from any directory."""

from pathlib import Path
import os

from reportlab import rl_config
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
# Keep the compressed PDF stream binary, including when copied to gh-pages.
rl_config.useA85 = False
OUTPUT = ROOT / "public" / "Nguyen-Viet-Anh-CV.pdf"
WIDTH = A4[0] - 80
font_dir = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
font_files = {"CV": "times.ttf", "CV-Bold": "timesbd.ttf",
              "CV-Italic": "timesi.ttf", "CV-BoldItalic": "timesbi.ttf"}
if all((font_dir / filename).exists() for filename in font_files.values()):
    for name, filename in font_files.items():
        pdfmetrics.registerFont(TTFont(name, str(font_dir / filename)))
    pdfmetrics.registerFontFamily(
        "CV", normal="CV", bold="CV-Bold", italic="CV-Italic", boldItalic="CV-BoldItalic",
    )
    regular, bold = "CV", "CV-Bold"
else:
    regular, bold = "Times-Roman", "Times-Bold"
BODY = ParagraphStyle("Body", fontName=regular, fontSize=9.6, leading=11.2)
META = ParagraphStyle("Meta", parent=BODY, spaceAfter=3)
BULLET = ParagraphStyle(
    "Bullet", parent=BODY, leftIndent=12, firstLineIndent=0,
    bulletIndent=0, bulletFontName=regular, bulletFontSize=9.6, spaceAfter=2.8,
)
HEADING = ParagraphStyle("Section", parent=BODY, fontName=bold, fontSize=11)
TITLE = ParagraphStyle(
    "Name", parent=BODY, fontName=bold, fontSize=24, leading=28,
    alignment=TA_CENTER, spaceAfter=2,
)
CENTER = ParagraphStyle("Contact", parent=BODY, alignment=TA_CENTER, leading=13)


def link(label, url):
    return f'<link href="{url}" color="#000000">{label}</link>'


story = []


def text(value, style=BODY):
    story.append(Paragraph(value, style))


def section(label):
    story.extend([
        Spacer(1, 7), Paragraph(label, HEADING), Spacer(1, 2),
        HRFlowable(width="100%", thickness=0.45, color=colors.black), Spacer(1, 3),
    ])


def entry(title, date):
    row = Table([
        [Paragraph(f"<b>{title}</b>", BODY),
         Paragraph(date, ParagraphStyle("Date", parent=BODY, alignment=2))]
    ], colWidths=[WIDTH - 112, 112])
    row.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    story.append(row)


def bullet(value):
    story.append(Paragraph(value, BULLET, bulletText="\u2022"))


text("Nguyen Viet Anh", TITLE)
text("Data Engineer | Applied Machine Learning | Ho Chi Minh City", CENTER)
text("(+84) 396 319 888 | " + link(
    "nguyenvietanh1803.hcmut@gmail.com", "mailto:nguyenvietanh1803.hcmut@gmail.com"
), CENTER)
text(" | ".join([
    link("github.com/VietAnh1803", "https://github.com/VietAnh1803"),
    link("LinkedIn", "https://www.linkedin.com/in/nguyenvietanh180304/"),
    link("Portfolio", "https://vietanh1803.github.io/VietAnhPortfolio/"),
    link("kaggle.com/vanh1803", "https://www.kaggle.com/vanh1803"),
]), CENTER)

section("Summary")
text("Data Engineer with experience in Oracle ETL, SQL, and Python development. My personal and academic projects "
     "include training and evaluating models with LightGBM and PyTorch, comparing OCR methods, and building an "
     "automated prediction-scoring tool. I focus on data preparation, validation, and making ML experiments reproducible.")

section("Education")
entry("Ho Chi Minh City University of Technology (HCMUT)", "2022 - Nov 2026")
text("Vietnam National University Ho Chi Minh City (VNU-HCM).")
text("Computer Science (Information Systems) - Graduated: Nov 2026.")

section("Experience")
entry("Data Engineer - OSAS Joint Stock Company", "Jun 2025 - Present")
bullet("Develop Oracle ETL from three source systems with PL/SQL and ODI 12c, including incremental loads and SCD "
       "Type 2 dimensions; configured GoldenGate CDC for a separate public-sector warehouse.")
bullet("Reconcile source and warehouse records and correct policy-counting and sales-channel classification errors.")
bullet("Built a Vietnamese financial-statement assistant with Python, FastAPI and Ollama, combining summaries and "
       "financial-ratio extraction with SQL/vector retrieval, source-page references and an ingestion queue.")

section("Projects")
entry("Adult Income - Classical ML and PyTorch", "Oct 2026")
text("<i>Coursework and later personal extension; UCI Adult</i> | " + link(
    "GitHub", "https://github.com/VietAnh1803/HCMUT_ML_AdultCensusIncome_Pipeline"
), META)
bullet("Checked duplicate feature rows and conflicting labels; fitted preprocessing on training only and selected models "
       "and thresholds on validation.")
bullet("Evaluated LightGBM and PyTorch models on 16,249 filtered, previously observed test records: LightGBM achieved "
       "86.73% accuracy and 0.9276 ROC-AUC; MLP accuracy was 84.09-84.50% across three seeds.")
bullet("Built a public-validation prediction-scoring tool with schema, ID and probability checks; added 50 automated tests "
       "covering scoring, early stopping and PyTorch checkpoint restoration.")
story.append(Spacer(1, 3))
entry("HealthMate - Wearable Health Monitoring", "Sep 2025 - May 2026")
text("<i>Graduation thesis; team of three</i> | " + link(
    "Backend", "https://github.com/Brookvita3/HealthMate"
) + " | " + link("Flutter app", "https://github.com/Btbach25/HealthMate_FE"), META)
bullet("Designed the Flutter interface and helped evaluate stress models using 869 labeled windows from 15 WESAD "
       "participants. Held out one participant at a time to assess performance on people outside the training set.")
bullet("Evaluated prescription OCR on 66 manually labeled samples. PaddleOCR with OpenCV and extraction rules "
       "achieved medication-name micro-F1 of 0.46, compared with 0.24 for PaddleOCR-VL; used the comparison to guide "
       "the app's OCR choice.")
story.append(Spacer(1, 3))
entry("Vietnam Stock Data Pipeline", "2025 - 2026")
text("<i>Personal project; streaming and warehouse</i> | " + link(
    "GitHub", "https://github.com/VietAnh1803/Big-data-vnstock-pipeline"
), META)
bullet("Connected VNStock, Kafka, PySpark Structured Streaming, TimescaleDB and Snowflake; used incremental sync, "
       "persisted watermarks, Bronze/Silver/DW layers and Streams &amp; Tasks.")
bullet("Built Streamlit/Plotly dashboards and Docker Compose services with Nginx, ZooKeeper, Kafka/Spark monitoring, "
       "pgAdmin and Linux/systemd operations.")

section("Technical Skills")
text("<b>ML &amp; Evaluation:</b> Python, NumPy, Pandas, scikit-learn, LightGBM, PyTorch, CatBoost, imbalanced-learn.")
text("<b>Data Engineering:</b> SQL, PL/SQL, Oracle, ODI, GoldenGate, Kafka, PySpark, PostgreSQL/TimescaleDB, Snowflake.")
text("<b>Applications &amp; Tools:</b> FastAPI, Flutter/Dart, OpenCV, PaddleOCR, Streamlit, Plotly, Git, Linux, Docker Compose.")

section("Certifications")
text(link("Python Project for Data Engineering", "https://coursera.org/verify/G0LTEVZM0KLX") + " - IBM/Coursera, 2026.")
text(link("Relational Database Administration (DBA)", "https://coursera.org/verify/GW2W3LEGSOQE")
     + " - IBM/Coursera, 2026. | "
     + link("All certificates", "https://vietanh1803.github.io/certificates-hub/"))

SimpleDocTemplate(
    str(OUTPUT), pagesize=A4, leftMargin=40, rightMargin=40,
    topMargin=31, bottomMargin=29, title="Nguyen Viet Anh - CV",
    author="Nguyen Viet Anh", subject="Data Engineering and Applied Machine Learning",
).build(story)
print(OUTPUT)
