// Links that leave the page open beside it, so the portfolio stays where it was.
export const newTab = { target: "_blank", rel: "noopener noreferrer" };

export const EMAIL = "nguyenvietanh1803.hcmut@gmail.com";
export const GITHUB = "https://github.com/VietAnh1803";
export const LINKEDIN = "https://www.linkedin.com/in/nguyenvietanh180304/";
export const KAGGLE = "https://www.kaggle.com/vanh1803";
export const CERTIFICATES = "https://vietanh1803.github.io/certificates-hub/";
export const STOCK = `${GITHUB}/Big-data-vnstock-pipeline`;

export const story = [
  {
    title: "Trades arrive in no particular order",
    text: "Kafka carries one message per trade. PySpark writes them to TimescaleDB in batches, every 15 seconds.",
  },
  {
    title: "Duplicates and bad rows drop out",
    text: "In trading hours, Airflow loads the new trades into Snowflake every five minutes. dbt keeps the valid rows, and only one copy of each.",
  },
  {
    title: "Many trades become one row",
    text: "The fact table holds one row per ticker and minute: open, high, low, close and volume.",
  },
  {
    title: "A late trade rebuilds its minute",
    text: "dbt finds the minute the trade belongs to and computes it again from all of its trades. A test then compares every minute with its source rows, and a difference fails the run.",
  },
];

// Client work: domain, tools and techniques only. No client or system names, no figures.
export const jobs = [
  {
    title: "Insurance data warehouse",
    text: "Loads from several source systems into a star schema, with incremental loads and SCD Type 2 history. When a report and its source disagree, I trace the difference back through the layers and fix the rule that caused it.",
    tools: "Oracle 19c, PL/SQL, ODI 12c",
    icons: ["oracle-database.png", "oracle-data-integrator.png", "oracle.svg"],
    diagram: true,
  },
  {
    title: "Public-sector data warehouse",
    text: "Change data capture from SQL Server and MongoDB into Oracle, and part of the logical and physical data model.",
    tools: "Oracle GoldenGate, SQL Server, MongoDB",
    icons: ["oracle-goldengate-mark.png", "sqlserver.svg", "mongodb.svg"],
  },
  {
    title: "Documents for a medical assistant",
    text: "A crawler feeds Kafka; a consumer cleans, splits and embeds public health documents into PostgreSQL. Offsets are committed only after the write succeeds, so a replay creates no duplicates.",
    tools: "Python, Kafka, pgvector, Docker",
    icons: ["python.svg", "apachekafka.svg", "postgresql.svg", "docker.svg"],
  },
  {
    title: "Financial-report assistant",
    text: "The ingestion and retrieval service: figures answered with SQL, text found with vector search, and every answer linked to its source page.",
    tools: "Python, FastAPI, PostgreSQL, OpenSearch",
    icons: ["python.svg", "fastapi.svg", "postgresql.svg", "opensearch.svg"],
  },
];

export const results = [
  {
    value: "93.8%",
    share: 93.8,
    label: "Stress classification, mean accuracy",
    note: "869 windows from 15 people, testing on one person at a time",
  },
  {
    value: "0.46",
    share: 46,
    label: "Medication names read by PaddleOCR, micro-F1",
    note: "PaddleOCR-VL scored 0.24 on the same 66 hand-labeled prescriptions",
  },
  {
    value: "0.92",
    share: 92,
    label: "Readiness score, R²",
    note: "Synthetic scores, 5-fold cross-validation",
  },
];

export const projects = [
  {
    title: "VA OmniRel",
    visual: "catalog",
    kind: "Personal project, beta",
    text: "A read-only server that describes PostgreSQL, Oracle, MySQL and SQL Server databases in one format, and checks SQL against the catalog without running it. Private repository; I can demo it on request.",
  },
  {
    title: "LeakageLab",
    visual: "timeline",
    kind: "Independent, AI-assisted",
    text: "Checks whether a model uses only what was known at prediction time: 50,000 synthetic transactions, delayed labels and splits by date.",
    links: [
      ["Source code", `${GITHUB}/LeakageLab`],
      [
        "Kaggle notebook",
        "https://www.kaggle.com/code/vanh1803/leakagelab-public-reference-solver",
      ],
    ],
  },
  {
    title: "Adult Income",
    visual: "roc",
    kind: "Coursework, later extended",
    text: "LightGBM and PyTorch on UCI Adult, with models chosen on validation data only. LightGBM reached 86.73% accuracy on 16,249 test rows that had been looked at before.",
    links: [
      ["Source code", `${GITHUB}/HCMUT_ML_AdultCensusIncome_Pipeline`],
      [
        "Results and limits",
        `${GITHUB}/HCMUT_ML_AdultCensusIncome_Pipeline/blob/main/docs/verified_results.md`,
      ],
    ],
  },
];

export const earlier = [
  ["AI content impact dashboard", `${GITHUB}/Data-Visualization-AI-Impact`],
  ["Smart Farm IoT", "https://github.com/baohuynhhcmut/smartfarm-fe"],
  [
    "Multi-vendor e-commerce",
    "https://github.com/HoaNguyenz/Multi_vendor_ecom",
  ],
];

// where: "work", "projects" or "both"
export const stack = [
  {
    stage: "Bring data in",
    tools: [
      [
        "Oracle GoldenGate",
        "Change data capture",
        "oracle-goldengate-mark.png",
        "work",
      ],
      ["Apache Kafka", "Message streaming", "apachekafka.svg", "both"],
      ["Python", "Crawlers and loaders", "python.svg", "both"],
    ],
  },
  {
    stage: "Transform",
    tools: [
      [
        "Oracle Data Integrator",
        "ODI 12c mappings",
        "oracle-data-integrator.png",
        "work",
      ],
      ["PL/SQL", "Procedures and MERGE", "oracle.svg", "work"],
      ["PySpark", "Structured Streaming", "apachespark.svg", "projects"],
      ["dbt", "Models and data tests", "dbt.svg", "projects"],
      ["Airflow", "Scheduling, backfills", "airflow.svg", "projects"],
    ],
  },
  {
    stage: "Store",
    tools: [
      ["Oracle Database", "19c warehouse", "oracle-database.png", "work"],
      ["PostgreSQL", "With pgvector", "postgresql.svg", "work"],
      ["Snowflake", "Star schema", "snowflake.svg", "projects"],
      ["TimescaleDB", "Time series", "timescale.svg", "projects", true],
      ["SQL Server", "CDC source", "sqlserver.svg", "work"],
      ["MongoDB", "CDC source", "mongodb.svg", "work"],
      ["MySQL", "Catalog metadata", "mysql.svg", "projects"],
    ],
  },
  {
    stage: "Serve",
    tools: [
      ["FastAPI", "Data services", "fastapi.svg", "work"],
      ["OpenSearch", "Report search", "opensearch.svg", "work"],
      ["Flutter", "Mobile apps", "flutter.svg", "both"],
      ["Streamlit", "Dashboards", "streamlit.svg", "projects"],
      ["Plotly", "Charts", "plotly.svg", "projects"],
    ],
  },
  {
    stage: "Model and ship",
    tools: [
      ["scikit-learn", "Model evaluation", "scikitlearn.svg", "projects"],
      ["PyTorch", "Neural networks", "pytorch.svg", "projects"],
      ["Ollama", "Local language models", "ollama.svg", "work"],
      ["Docker", "Images and Compose", "docker.svg", "both"],
      [
        "GitHub Actions",
        "Tests on every push",
        "githubactions.svg",
        "projects",
      ],
    ],
  },
];

const verify = (id) => `https://www.coursera.org/verify/${id}`;
// Most relevant to data engineering first.
export const certificates = [
  [
    "ETL and Data Pipelines with Shell, Airflow and Kafka",
    "IBM, Oct 2026",
    "ibm-etl-airflow-kafka.webp",
    verify("X75T3K2HDDF6"),
  ],
  [
    "Data Warehouse Fundamentals",
    "IBM, Nov 2026",
    "ibm-data-warehouse.webp",
    verify("2Z866ANZDJGO"),
  ],
  [
    "Python Project for Data Engineering",
    "IBM, Aug 2026",
    "ibm-python-project.webp",
    verify("G0LTEVZM0KLX"),
  ],
  [
    "Relational Database Administration (DBA)",
    "IBM, Oct 2026",
    "ibm-dba.jpg",
    verify("GW2W3LEGSOQE"),
  ],
  [
    "Databases and SQL for Data Science with Python",
    "IBM, Sep 2026",
    "ibm-sql.webp",
    verify("1URYNTICH2R7"),
  ],
  [
    "Hands-on Introduction to Linux Commands and Shell Scripting",
    "IBM, Sep 2026",
    "ibm-linux.webp",
    verify("FE815E5XYGDY"),
  ],
  [
    "Introduction to Data Engineering",
    "IBM, Aug 2026",
    "ibm-intro-data-engineering-cropped.webp",
    verify("M1BKYHR20V6U"),
  ],
  [
    "Introduction to Relational Databases (RDBMS)",
    "IBM, Sep 2026",
    "ibm-relational-databases-cropped.webp",
    verify("MQC0S2FFHCM5"),
  ],
  [
    "Python for Data Science, AI & Development",
    "IBM, Sep 2026",
    "ibm-python-data-science-cropped.webp",
    verify("F3ZLX53QOUHF"),
  ],
];
