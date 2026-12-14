/**
 * dictionary.js
 * Requisitos por perfil, agrupados.
 *
 * Cada requisito es un GRUPO de alternativas: con que el CV mencione
 * cualquiera de los términos, el requisito se cumple. Así, un CV que dice
 * "React" cumple "Framework frontend" aunque no diga "Angular" ni "Vue".
 *
 * Peso: 3 = clave, 2 = importante, 1 = suma.
 * Los términos se comparan normalizados (sin acentos, mayúsculas ni símbolos)
 * y por palabra completa, en español y en inglés.
 */

export const LEVELS = {
    3: 'Clave',
    2: 'Importante',
    1: 'Suma'
};

// ---------- Grupos reutilizables ----------
const G = {
    jsTs: { name: 'JavaScript / TypeScript', terms: ['JavaScript', 'TypeScript', 'ES6', 'ECMAScript'] },
    frontendFw: { name: 'Framework frontend', terms: ['React', 'React.js', 'ReactJS', 'Angular', 'Vue', 'Vue.js', 'VueJS', 'Svelte', 'Next.js', 'NextJS', 'Nuxt', 'Astro', 'Remix', 'SolidJS'] },
    htmlCss: { name: 'HTML y CSS', terms: ['HTML', 'HTML5', 'CSS', 'CSS3', 'Sass', 'SCSS', 'Tailwind', 'Tailwind CSS', 'Bootstrap', 'Styled Components', 'CSS Modules'] },
    backend: { name: 'Backend (lenguaje o framework)', terms: ['Node.js', 'Node', 'NodeJS', 'NestJS', 'Express', 'Express.js', 'Django', 'FastAPI', 'Flask', 'Spring', 'Spring Boot', 'Java', 'Python', 'C#', '.NET', 'ASP.NET', 'Go', 'Golang', 'PHP', 'Laravel', 'Ruby on Rails', 'Rails', 'Kotlin'] },
    backendLang: { name: 'Lenguaje de backend', terms: ['Node.js', 'Node', 'NodeJS', 'TypeScript', 'JavaScript', 'Java', 'Python', 'C#', 'Go', 'Golang', 'PHP', 'Ruby', 'Kotlin', 'Rust', 'Scala'] },
    backendFw: { name: 'Framework de backend', terms: ['NestJS', 'Express', 'Express.js', 'Fastify', 'Spring', 'Spring Boot', 'Django', 'FastAPI', 'Flask', '.NET', 'ASP.NET', 'Laravel', 'Ruby on Rails', 'Rails', 'Gin', 'Fiber', 'Hono'] },
    database: { name: 'Bases de datos', terms: ['SQL', 'PostgreSQL', 'Postgres', 'MySQL', 'SQL Server', 'MariaDB', 'SQLite', 'Oracle', 'MongoDB', 'Mongo', 'Redis', 'DynamoDB', 'Firestore', 'Firebase', 'Supabase', 'NoSQL', 'Prisma', 'TypeORM', 'Sequelize', 'Mongoose', 'bases de datos', 'base de datos', 'databases'] },
    sql: { name: 'SQL y bases relacionales', terms: ['SQL', 'PostgreSQL', 'Postgres', 'MySQL', 'SQL Server', 'MariaDB', 'SQLite', 'Oracle', 'T-SQL', 'PL/SQL', 'bases de datos relacionales'] },
    nosqlCache: { name: 'NoSQL o caché', terms: ['MongoDB', 'Mongo', 'Redis', 'DynamoDB', 'Cassandra', 'Firestore', 'NoSQL', 'Elasticsearch', 'caché', 'cache', 'caching'] },
    apis: { name: 'APIs', terms: ['API', 'APIs', 'REST', 'RESTful', 'API REST', 'APIs REST', 'API RESTful', 'GraphQL', 'gRPC', 'WebSockets', 'webhooks', 'Swagger', 'OpenAPI'] },
    git: { name: 'Control de versiones', terms: ['Git', 'GitHub', 'GitLab', 'Bitbucket', 'control de versiones', 'version control'] },
    devTesting: { name: 'Testing', terms: ['Jest', 'Vitest', 'Mocha', 'Jasmine', 'Pytest', 'JUnit', 'Cypress', 'Playwright', 'Testing Library', 'Supertest', 'testing', 'tests', 'unit tests', 'tests unitarios', 'pruebas unitarias', 'TDD', 'e2e'] },
    frontTesting: { name: 'Testing frontend', terms: ['Jest', 'Vitest', 'Testing Library', 'React Testing Library', 'Cypress', 'Playwright', 'Storybook', 'testing', 'tests', 'e2e'] },
    cicd: { name: 'CI/CD', terms: ['CI/CD', 'CI', 'CD', 'integración continua', 'continuous integration', 'GitHub Actions', 'GitLab CI', 'Jenkins', 'CircleCI', 'Azure DevOps', 'Bitbucket Pipelines', 'pipelines', 'pipeline'] },
    cloud: { name: 'Cloud y deploy', terms: ['AWS', 'Amazon Web Services', 'Azure', 'GCP', 'Google Cloud', 'Vercel', 'Netlify', 'Heroku', 'Firebase', 'DigitalOcean', 'Render', 'Railway', 'Cloudflare', 'cloud', 'nube'] },
    cloudProvider: { name: 'Proveedor cloud', terms: ['AWS', 'Amazon Web Services', 'Azure', 'GCP', 'Google Cloud', 'Google Cloud Platform', 'Oracle Cloud', 'OCI'] },
    containers: { name: 'Contenedores', terms: ['Docker', 'Docker Compose', 'Kubernetes', 'K8s', 'EKS', 'AKS', 'GKE', 'ECS', 'Fargate', 'OpenShift', 'contenedores', 'containers'] },
    agile: { name: 'Metodologías ágiles', terms: ['Agile', 'ágil', 'ágiles', 'metodologías ágiles', 'Scrum', 'Kanban', 'sprints', 'sprint', 'Jira'] },
    auth: { name: 'Autenticación y seguridad', terms: ['JWT', 'OAuth', 'OAuth2', 'OpenID', 'autenticación', 'authentication', 'autorización', 'authorization', 'roles', 'RBAC', 'seguridad', 'security', 'OWASP', 'bcrypt'] },
    architecture: { name: 'Arquitectura', terms: ['microservicios', 'microservices', 'arquitectura', 'architecture', 'event-driven', 'eventos', 'colas', 'queues', 'RabbitMQ', 'Kafka', 'SQS', 'SNS', 'serverless', 'monolito modular', 'clean architecture', 'hexagonal', 'DDD'] },
    stateMgmt: { name: 'Manejo de estado', terms: ['Redux', 'Redux Toolkit', 'Zustand', 'Context API', 'MobX', 'Pinia', 'Vuex', 'NgRx', 'RxJS', 'TanStack Query', 'React Query', 'SWR', 'Jotai', 'Recoil'] },
    a11yResponsive: { name: 'Responsive y accesibilidad', terms: ['responsive', 'mobile first', 'accesibilidad', 'accessibility', 'a11y', 'WCAG', 'ARIA'] },
    webPerf: { name: 'Performance y SEO', terms: ['performance', 'rendimiento', 'optimización', 'optimization', 'Lighthouse', 'Core Web Vitals', 'SEO', 'lazy loading', 'SSR', 'SSG'] },
    buildTools: { name: 'Herramientas de build', terms: ['Vite', 'Webpack', 'Babel', 'esbuild', 'Turbopack', 'Rollup', 'npm', 'pnpm', 'Yarn', 'monorepo', 'Turborepo'] },
    design: { name: 'Diseño y UX', terms: ['Figma', 'UX', 'UI', 'UX/UI', 'UI/UX', 'diseño', 'design system', 'sistema de diseño', 'prototipos', 'prototyping'] },
    linux: { name: 'Linux y scripting', terms: ['Linux', 'Ubuntu', 'Bash', 'shell', 'scripting', 'PowerShell', 'Unix'] },
    python: { name: 'Python', terms: ['Python', 'pandas', 'NumPy', 'PySpark', 'Jupyter'] },
    dataLang: { name: 'Lenguaje para datos', terms: ['Python', 'Scala', 'Java', 'pandas', 'PySpark'] },
    etl: { name: 'ETL y pipelines de datos', terms: ['ETL', 'ELT', 'ETL/ELT', 'pipelines de datos', 'data pipelines', 'pipeline de datos', 'data pipeline', 'Airflow', 'Apache Airflow', 'dbt', 'Prefect', 'Dagster', 'Glue', 'AWS Glue', 'Data Factory', 'Azure Data Factory', 'Informatica', 'SSIS'] },
    bigData: { name: 'Big Data / streaming', terms: ['Spark', 'Apache Spark', 'PySpark', 'Hadoop', 'Databricks', 'Kafka', 'Flink', 'Beam', 'Hive', 'big data', 'streaming'] },
    warehouse: { name: 'Data Warehouse / Lake', terms: ['data warehouse', 'datawarehouse', 'data lake', 'lakehouse', 'Snowflake', 'BigQuery', 'Redshift', 'Synapse', 'Delta Lake', 'data mart'] },
    dataModeling: { name: 'Modelado de datos', terms: ['modelado de datos', 'data modeling', 'modelo dimensional', 'dimensional modeling', 'star schema', 'esquema estrella', 'normalización'] },
    dataQuality: { name: 'Calidad y gobierno de datos', terms: ['calidad de datos', 'data quality', 'gobierno de datos', 'gobernanza de datos', 'data governance', 'Great Expectations', 'linaje', 'lineage'] },
    iac: { name: 'Infraestructura como código', terms: ['Terraform', 'CloudFormation', 'CDK', 'AWS CDK', 'Pulumi', 'Bicep', 'ARM templates', 'Ansible', 'infraestructura como código', 'infrastructure as code', 'IaC'] },
    networking: { name: 'Redes', terms: ['VPC', 'networking', 'redes', 'DNS', 'load balancer', 'balanceador de carga', 'ALB', 'subnets', 'subredes', 'CDN', 'CloudFront', 'TCP/IP', 'VPN'] },
    monitoring: { name: 'Monitoreo y observabilidad', terms: ['CloudWatch', 'Prometheus', 'Grafana', 'Datadog', 'New Relic', 'ELK', 'OpenTelemetry', 'monitoreo', 'monitoring', 'observabilidad', 'observability', 'logs', 'logging', 'alertas'] },
    cloudSecurity: { name: 'Seguridad cloud', terms: ['IAM', 'seguridad', 'security', 'KMS', 'Secrets Manager', 'Key Vault', 'WAF', 'least privilege', 'mínimo privilegio', 'DevSecOps'] },
    serverless: { name: 'Serverless', terms: ['Lambda', 'AWS Lambda', 'serverless', 'Cloud Functions', 'Azure Functions', 'Cloud Run', 'API Gateway', 'Step Functions'] },
    finops: { name: 'Costos cloud', terms: ['costos', 'costs', 'FinOps', 'cost optimization', 'optimización de costos', 'presupuesto'] },
    mlFw: { name: 'Machine Learning', terms: ['machine learning', 'aprendizaje automático', 'ML', 'TensorFlow', 'PyTorch', 'scikit-learn', 'sklearn', 'Keras', 'XGBoost', 'LightGBM', 'Hugging Face', 'transformers', 'deep learning', 'LLM', 'LLMs'] },
    mlDeploy: { name: 'Despliegue de modelos', terms: ['MLflow', 'Kubeflow', 'SageMaker', 'Vertex AI', 'Azure ML', 'BentoML', 'Seldon', 'KServe', 'TorchServe', 'model serving', 'model deployment', 'despliegue de modelos', 'MLOps', 'feature store'] },
    mlMonitoring: { name: 'Monitoreo de modelos', terms: ['model monitoring', 'monitoreo de modelos', 'drift', 'data drift', 'Evidently', 'Prometheus', 'Grafana', 'observabilidad'] },
    e2eTools: { name: 'Herramientas de automatización', terms: ['Selenium', 'Cypress', 'Playwright', 'WebdriverIO', 'Appium', 'Puppeteer', 'TestCafe', 'Robot Framework', 'Katalon'] },
    qaLang: { name: 'Lenguaje de programación', terms: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'Kotlin', 'Ruby'] },
    apiTesting: { name: 'Testing de APIs', terms: ['Postman', 'Newman', 'REST Assured', 'RestAssured', 'Karate', 'SoapUI', 'Insomnia', 'API testing', 'pruebas de API', 'testing de APIs', 'Supertest'] },
    unitFw: { name: 'Frameworks de test', terms: ['Jest', 'Vitest', 'Mocha', 'JUnit', 'TestNG', 'Pytest', 'NUnit', 'xUnit', 'Jasmine'] },
    bdd: { name: 'BDD / TDD', terms: ['BDD', 'TDD', 'Cucumber', 'Gherkin', 'SpecFlow', 'Behave'] },
    perfTesting: { name: 'Pruebas de performance', terms: ['JMeter', 'k6', 'Gatling', 'Locust', 'performance testing', 'pruebas de performance', 'pruebas de carga', 'load testing', 'stress testing'] },
    testMgmt: { name: 'Gestión de pruebas y bugs', terms: ['Jira', 'TestRail', 'Xray', 'Zephyr', 'Azure DevOps', 'qTest', 'Mantis', 'Bugzilla', 'Trello', 'ClickUp'] },
    testDesign: { name: 'Diseño de casos de prueba', terms: ['casos de prueba', 'test cases', 'plan de pruebas', 'test plan', 'diseño de pruebas', 'test design', 'escenarios de prueba', 'test scenarios', 'matriz de trazabilidad', 'criterios de aceptación', 'acceptance criteria'] },
    testTypes: { name: 'Tipos de prueba', terms: ['funcional', 'funcionales', 'functional testing', 'regresión', 'regression', 'smoke', 'sanity', 'exploratorio', 'exploratory', 'UAT', 'pruebas de aceptación', 'integración', 'integration testing', 'caja negra', 'black box'] },
    bugReporting: { name: 'Reporte de defectos', terms: ['bugs', 'bug', 'defectos', 'defects', 'incidencias', 'reporte de bugs', 'bug report', 'bug tracking', 'seguimiento de defectos'] },
    mobile: { name: 'Mobile', terms: ['mobile', 'móvil', 'móviles', 'Android', 'iOS', 'React Native', 'Flutter', 'Appium'] },
    secBase: { name: 'Seguridad de la información', terms: ['ciberseguridad', 'cybersecurity', 'seguridad informática', 'seguridad de la información', 'information security', 'infosec', 'seguridad'] },
    pentest: { name: 'Pentesting y vulnerabilidades', terms: ['pentesting', 'pentest', 'penetration testing', 'ethical hacking', 'hacking ético', 'Burp Suite', 'Metasploit', 'Nmap', 'OWASP', 'Kali', 'Nessus', 'vulnerabilidades', 'vulnerabilities', 'gestión de vulnerabilidades'] },
    siem: { name: 'SIEM y monitoreo', terms: ['SIEM', 'Splunk', 'QRadar', 'Sentinel', 'Microsoft Sentinel', 'Wazuh', 'SOC', 'ELK', 'EDR', 'XDR', 'CrowdStrike'] },
    netSec: { name: 'Seguridad de redes', terms: ['firewall', 'firewalls', 'redes', 'networking', 'TCP/IP', 'VPN', 'IDS', 'IPS', 'Wireshark', 'segmentación'] },
    compliance: { name: 'Normas y cumplimiento', terms: ['ISO 27001', 'ISO27001', 'NIST', 'GDPR', 'RGPD', 'PCI DSS', 'PCI', 'SOC 2', 'SOC2', 'compliance', 'cumplimiento', 'auditoría', 'audit', 'CIS'] },
    incident: { name: 'Respuesta a incidentes', terms: ['respuesta a incidentes', 'incident response', 'incidentes', 'incidents', 'forense', 'forensics', 'threat hunting', 'análisis de malware', 'malware'] },
    secScripting: { name: 'Scripting', terms: ['Python', 'Bash', 'PowerShell', 'Linux', 'scripting'] },
    discovery: { name: 'Discovery e investigación', terms: ['product discovery', 'discovery', 'investigación de usuarios', 'user research', 'entrevistas', 'interviews', 'validación', 'hipótesis', 'jobs to be done', 'JTBD'] },
    strategy: { name: 'Estrategia y roadmap', terms: ['roadmap', 'estrategia de producto', 'product strategy', 'visión de producto', 'product vision', 'priorización', 'prioritization', 'OKR', 'OKRs', 'RICE'] },
    metrics: { name: 'Métricas y analítica', terms: ['KPI', 'KPIs', 'métricas', 'metrics', 'analytics', 'analítica', 'Mixpanel', 'Amplitude', 'Google Analytics', 'GA4', 'A/B testing', 'experimentos', 'experimentación', 'conversión', 'retención', 'funnel'] },
    backlog: { name: 'Backlog y requerimientos', terms: ['user stories', 'historias de usuario', 'backlog', 'product backlog', 'PRD', 'requerimientos', 'requirements', 'especificaciones', 'criterios de aceptación'] },
    stakeholders: { name: 'Negocio y stakeholders', terms: ['stakeholders', 'negocio', 'business', 'go-to-market', 'GTM', 'clientes', 'customers', 'ventas', 'sales'] },
    dataBasic: { name: 'Datos', terms: ['SQL', 'datos', 'data', 'Excel', 'Looker', 'Tableau', 'Power BI', 'Metabase'] },
    techLiteracy: { name: 'Base técnica', terms: ['API', 'APIs', 'IA', 'AI', 'inteligencia artificial', 'arquitectura', 'técnico', 'technical', 'desarrollo', 'development', 'SaaS'] },

    // ---------- SDET ----------
    testFramework: { name: 'Diseño de frameworks de testing', terms: ['framework de automatización', 'frameworks de automatización', 'automation framework', 'test framework', 'testing framework', 'Page Object', 'Page Object Model', 'POM', 'Screenplay', 'arquitectura de tests', 'test architecture', 'test harness'] },
    contractMocks: { name: 'Contract testing y mocks', terms: ['contract testing', 'Pact', 'WireMock', 'MockServer', 'mocks', 'mocking', 'stubs', 'test doubles', 'Testcontainers'] },

    // ---------- Mobile ----------
    mobileFw: { name: 'Desarrollo mobile', terms: ['React Native', 'Flutter', 'SwiftUI', 'UIKit', 'Jetpack Compose', 'Android', 'iOS', 'Xamarin', '.NET MAUI', 'MAUI', 'Ionic', 'Expo Go', 'Kotlin Multiplatform'] },
    mobileLang: { name: 'Lenguaje mobile', terms: ['Swift', 'Kotlin', 'Dart', 'Objective-C', 'Java', 'TypeScript', 'JavaScript'] },
    mobileStores: { name: 'Publicación en tiendas', terms: ['App Store', 'Google Play', 'Play Store', 'TestFlight', 'Fastlane', 'App Store Connect', 'Play Console', 'Codemagic', 'Bitrise', 'EAS'] },
    mobileNative: { name: 'Funciones nativas', terms: ['notificaciones push', 'push notifications', 'Firebase', 'FCM', 'geolocalización', 'geolocation', 'offline', 'deep links', 'deep linking', 'SQLite', 'Realm', 'Core Data', 'Room Database', 'biometría', 'biometrics'] },
    mobileTesting: { name: 'Testing mobile', terms: ['Detox', 'XCTest', 'XCUITest', 'Espresso', 'Appium', 'Maestro', 'Jest', 'unit tests', 'tests unitarios', 'pruebas unitarias', 'testing'] },

    // ---------- DevOps / SRE ----------
    orchestration: { name: 'Contenedores y orquestación', terms: ['Kubernetes', 'K8s', 'EKS', 'AKS', 'GKE', 'OpenShift', 'Docker', 'Helm', 'ECS', 'Nomad'] },
    gitops: { name: 'GitOps y releases', terms: ['GitOps', 'Argo CD', 'ArgoCD', 'Flux', 'Helm', 'Spinnaker', 'blue-green', 'canary', 'feature flags', 'rollback'] },
    sre: { name: 'Prácticas de SRE', terms: ['SRE', 'site reliability', 'SLO', 'SLOs', 'SLI', 'SLA', 'error budget', 'on-call', 'guardias', 'postmortem', 'postmortems', 'post-mortem', 'alta disponibilidad', 'high availability', 'disaster recovery', 'incident management', 'gestión de incidentes'] },
    devopsScripting: { name: 'Scripting', terms: ['Bash', 'Python', 'Go', 'Golang', 'PowerShell', 'scripting', 'shell'] },

    // ---------- Datos: análisis y ciencia ----------
    biTools: { name: 'Herramientas de BI', terms: ['Power BI', 'Tableau', 'Looker', 'Looker Studio', 'Data Studio', 'Metabase', 'Qlik', 'Qlik Sense', 'Superset', 'Redash'] },
    spreadsheets: { name: 'Excel avanzado', terms: ['Excel', 'Google Sheets', 'tablas dinámicas', 'pivot tables', 'BUSCARV', 'VLOOKUP', 'XLOOKUP', 'Power Query', 'macros', 'VBA'] },
    dataViz: { name: 'Visualización y reportes', terms: ['dashboards', 'dashboard', 'tableros', 'reportes', 'reportería', 'reporting', 'visualización de datos', 'data visualization', 'storytelling', 'data storytelling', 'informes'] },
    stats: { name: 'Estadística', terms: ['estadística', 'statistics', 'estadístico', 'statistical', 'A/B testing', 'tests A/B', 'pruebas de hipótesis', 'hypothesis testing', 'regresión', 'regression', 'probabilidad', 'probability', 'inferencia', 'inference'] },
    dataScienceLibs: { name: 'Librerías de ciencia de datos', terms: ['pandas', 'NumPy', 'SciPy', 'scikit-learn', 'sklearn', 'statsmodels', 'Matplotlib', 'Seaborn', 'Plotly', 'Jupyter', 'RStudio', 'tidyverse', 'ggplot2'] },
    nlpLlm: { name: 'NLP / IA generativa', terms: ['NLP', 'procesamiento de lenguaje natural', 'natural language processing', 'LLM', 'LLMs', 'RAG', 'embeddings', 'LangChain', 'OpenAI', 'prompt engineering', 'IA generativa', 'generative AI', 'GenAI', 'computer vision', 'visión por computadora'] },

    // ---------- Fintech ----------
    finDomain: { name: 'Dominio financiero', terms: ['fintech', 'pagos', 'payments', 'pasarela de pagos', 'payment gateway', 'Stripe', 'Mercado Pago', 'MercadoPago', 'PayPal', 'Adyen', 'banca', 'banking', 'home banking', 'bancos', 'transferencias', 'billetera virtual', 'billeteras', 'wallet', 'tarjetas de crédito', 'medios de pago', 'conciliación', 'reconciliation', 'ledger', 'contabilidad', 'accounting', 'finanzas', 'finance', 'financiero', 'financial', 'trading', 'inversiones', 'investments', 'créditos', 'préstamos', 'lending', 'seguros', 'insurtech'] },
    finCompliance: { name: 'Regulación y fraude', terms: ['KYC', 'AML', 'PLD', 'prevención de lavado', 'anti-money laundering', 'PCI DSS', 'PCI', 'BCRA', 'CNV', 'regulatorio', 'regulatory', 'compliance', 'fraude', 'fraud', 'antifraude', 'prevención de fraude', 'scoring crediticio', 'credit scoring', 'gestión de riesgo', 'gestión de riesgos', 'risk management'] },
    transactions: { name: 'Transacciones y consistencia', terms: ['transacciones', 'transactions', 'transaccional', 'ACID', 'idempotencia', 'idempotency', 'concurrencia', 'concurrency', 'consistencia', 'consistency', 'Kafka', 'RabbitMQ', 'SQS', 'event sourcing', 'colas de mensajes', 'message queues'] },

    // ---------- Business Analyst ----------
    elicitation: { name: 'Relevamiento y análisis funcional', terms: ['relevamiento', 'relevamientos', 'levantamiento de requerimientos', 'requirements gathering', 'requirements elicitation', 'análisis funcional', 'analista funcional', 'functional analysis', 'especificación funcional', 'especificaciones funcionales', 'functional specification', 'casos de uso', 'use cases', 'documentación funcional', 'business analysis', 'análisis de negocio'] },
    processModeling: { name: 'Modelado de procesos', terms: ['BPMN', 'modelado de procesos', 'process modeling', 'process mapping', 'mapeo de procesos', 'diagramas de flujo', 'flowcharts', 'flujogramas', 'UML', 'AS-IS', 'TO-BE', 'Bizagi', 'mejora de procesos', 'process improvement'] },
    docTools: { name: 'Herramientas de documentación', terms: ['Confluence', 'Jira', 'Miro', 'Visio', 'Lucidchart', 'Draw.io', 'Notion', 'Azure DevOps', 'Figma'] },
    uat: { name: 'Validación con usuarios', terms: ['UAT', 'pruebas de aceptación', 'user acceptance testing', 'testing funcional', 'pruebas funcionales', 'validación funcional', 'criterios de aceptación', 'acceptance criteria'] },

    // ---------- UX / UI ----------
    designTools: { name: 'Herramientas de diseño', terms: ['Figma', 'Sketch', 'Adobe XD', 'Framer', 'Illustrator', 'Photoshop', 'InVision', 'Penpot', 'Axure'] },
    uxResearch: { name: 'Investigación UX', terms: ['user research', 'investigación de usuarios', 'UX research', 'entrevistas a usuarios', 'user interviews', 'pruebas de usabilidad', 'usability testing', 'test de usabilidad', 'user personas', 'buyer persona', 'journey map', 'customer journey', 'card sorting', 'heurísticas', 'heuristic evaluation', 'benchmark'] },
    prototyping: { name: 'Wireframes y prototipos', terms: ['wireframes', 'wireframing', 'prototipos', 'prototipado', 'prototyping', 'prototypes', 'mockups', 'user flows', 'flujos de usuario', 'arquitectura de información', 'information architecture'] },
    designSystem: { name: 'Design system', terms: ['design system', 'design systems', 'sistema de diseño', 'UI kit', 'guía de estilos', 'style guide', 'atomic design', 'design tokens'] },
    portfolio: { name: 'Portfolio', terms: ['portfolio', 'portafolio', 'Behance', 'Dribbble'] },

    // ---------- Soporte IT ----------
    helpdesk: { name: 'Soporte técnico', terms: ['soporte técnico', 'technical support', 'help desk', 'helpdesk', 'mesa de ayuda', 'service desk', 'soporte IT', 'IT support', 'soporte a usuarios', 'soporte de primer nivel', 'soporte nivel 1', 'N1', 'N2', 'tickets'] },
    osOffice: { name: 'Sistemas operativos y ofimática', terms: ['Windows', 'Windows 10', 'Windows 11', 'Windows Server', 'Linux', 'macOS', 'Office 365', 'Microsoft 365', 'M365', 'Google Workspace', 'Outlook', 'Exchange'] },
    identity: { name: 'Usuarios y permisos', terms: ['Active Directory', 'Azure AD', 'Entra ID', 'Microsoft Entra', 'GPO', 'directivas de grupo', 'LDAP', 'gestión de usuarios', 'user management', 'permisos', 'Intune'] },
    itsm: { name: 'Gestión de servicios (ITSM)', terms: ['ITIL', 'ServiceNow', 'Jira Service Management', 'GLPI', 'Zendesk', 'Freshdesk', 'Freshservice', 'osTicket', 'SLA', 'gestión de incidentes'] },
    hardwareIT: { name: 'Hardware y equipos', terms: ['hardware', 'impresoras', 'printers', 'periféricos', 'armado de PC', 'mantenimiento de equipos', 'reparación de PC', 'notebooks', 'backups', 'copias de seguridad', 'antivirus', 'acceso remoto', 'remote desktop', 'TeamViewer', 'AnyDesk'] },

    // ---------- Ciberseguridad por puesto ----------
    alertTriage: { name: 'Triage de alertas', terms: ['triage', 'alertas', 'alerts', 'alert triage', 'playbooks', 'runbooks', 'SOAR', 'casos de seguridad', 'falsos positivos', 'false positives', 'escalamiento', 'escalation', 'monitoreo 24/7', '24x7'] },
    threatIntel: { name: 'Threat intelligence', terms: ['threat intelligence', 'inteligencia de amenazas', 'CTI', 'MITRE ATT&CK', 'MITRE', 'ATT&CK', 'IOC', 'IOCs', 'IoC', 'TTPs', 'VirusTotal', 'MISP', 'threat hunting'] },
    logSources: { name: 'Análisis de logs', terms: ['logs', 'análisis de logs', 'log analysis', 'Windows Event Logs', 'Event Viewer', 'Sysmon', 'syslog', 'Zeek', 'Suricata', 'Snort', 'KQL', 'SPL'] },
    webAppSec: { name: 'Seguridad de aplicaciones web', terms: ['OWASP Top 10', 'OWASP', 'XSS', 'cross-site scripting', 'SQL injection', 'inyección SQL', 'SQLi', 'CSRF', 'SSRF', 'IDOR', 'RCE', 'Burp Suite', 'OWASP ZAP', 'ZAP', 'seguridad web', 'web security'] },
    adAttacks: { name: 'Active Directory y post-explotación', terms: ['Active Directory', 'BloodHound', 'Kerberoasting', 'Kerberos', 'Mimikatz', 'privilege escalation', 'escalada de privilegios', 'escalamiento de privilegios', 'lateral movement', 'movimiento lateral', 'Impacket', 'CrackMapExec', 'NetExec'] },
    secReporting: { name: 'Reportes de vulnerabilidades', terms: ['CVSS', 'CVE', 'CVEs', 'informe técnico', 'informes técnicos', 'reporte de vulnerabilidades', 'vulnerability report', 'pentest report', 'informe de pentest', 'remediación', 'remediation', 'informe ejecutivo'] },
    offensiveCerts: { name: 'Certificaciones ofensivas', terms: ['OSCP', 'OSEP', 'OSWE', 'eJPT', 'eCPPT', 'eWPT', 'eWPTX', 'PNPT', 'CRTP', 'CRTO', 'CEH', 'GPEN'] },
    ctf: { name: 'CTFs y práctica', terms: ['CTF', 'CTFs', 'Hack The Box', 'HackTheBox', 'HTB', 'TryHackMe', 'bug bounty', 'HackerOne', 'Bugcrowd', 'Intigriti', 'PortSwigger', 'VulnHub'] },
    socCerts: { name: 'Certificaciones de SOC', terms: ['CompTIA Security+', 'CySA+', 'CompTIA CySA+', 'BTL1', 'Blue Team Level 1', 'SC-200', 'GCIH', 'CCNA CyberOps', 'Cisco CyberOps', 'Splunk Core Certified'] },
    secureDev: { name: 'Desarrollo seguro (SAST/DAST/SCA)', terms: ['SAST', 'DAST', 'SCA', 'IAST', 'Snyk', 'SonarQube', 'Checkmarx', 'Veracode', 'Semgrep', 'Fortify', 'Dependabot', 'GitHub Advanced Security', 'secure code review', 'revisión de código seguro', 'código seguro', 'secure coding', 'desarrollo seguro', 'SSDLC', 'secure SDLC'] },
    threatModeling: { name: 'Modelado de amenazas', terms: ['threat modeling', 'modelado de amenazas', 'STRIDE', 'PASTA', 'arquitectura segura', 'security architecture', 'security by design', 'seguridad desde el diseño'] },
    containerSec: { name: 'Seguridad de contenedores y supply chain', terms: ['Trivy', 'Grype', 'container security', 'seguridad de contenedores', 'Kubernetes security', 'image scanning', 'Falco', 'OPA', 'Gatekeeper', 'Kyverno', 'SBOM', 'supply chain security', 'Sigstore', 'Cosign', 'secrets scanning', 'Gitleaks', 'Vault', 'HashiCorp Vault'] },
    cspm: { name: 'Postura de seguridad cloud', terms: ['CSPM', 'CNAPP', 'CWPP', 'Wiz', 'Prisma Cloud', 'Orca', 'Security Hub', 'AWS Security Hub', 'GuardDuty', 'Defender for Cloud', 'Microsoft Defender for Cloud', 'Security Command Center', 'CloudTrail', 'AWS Config', 'Azure Policy'] },
    cloudSecCerts: { name: 'Certificaciones de seguridad cloud', terms: ['AWS Certified Security', 'AWS Security Specialty', 'AZ-500', 'SC-100', 'CCSP', 'CCSK', 'Google Professional Cloud Security Engineer'] },
    riskMgmt: { name: 'Gestión de riesgos', terms: ['gestión de riesgos', 'gestión de riesgo', 'risk management', 'análisis de riesgos', 'risk assessment', 'evaluación de riesgos', 'matriz de riesgos', 'risk register', 'registro de riesgos', 'third-party risk', 'riesgo de terceros', 'TPRM', 'BIA'] },
    secPolicies: { name: 'Políticas, controles y continuidad', terms: ['políticas de seguridad', 'security policies', 'procedimientos', 'procedures', 'controles', 'controls', 'SGSI', 'ISMS', 'BCP', 'DRP', 'continuidad del negocio', 'business continuity', 'plan de continuidad', 'concientización', 'security awareness', 'clasificación de la información'] },
    audits: { name: 'Auditorías', terms: ['auditoría', 'auditorías', 'audit', 'audits', 'auditor', 'auditor interno', 'internal audit', 'evidencias', 'hallazgos', 'findings', 'gap analysis', 'análisis de brechas', 'certificación ISO'] },
    grcCerts: { name: 'Certificaciones de GRC', terms: ['CISA', 'CISM', 'CISSP', 'CRISC', 'CGEIT', 'ISO 27001 Lead Auditor', 'ISO 27001 Lead Implementer', 'Lead Auditor', 'Lead Implementer', 'ISO 27001 Internal Auditor'] },
    privacy: { name: 'Protección de datos', terms: ['protección de datos', 'protección de datos personales', 'datos personales', 'data protection', 'privacidad', 'privacy', 'GDPR', 'RGPD', 'Ley 25.326', 'LGPD', 'DPO', 'DPIA'] },

    // ---------- Forward Deployed Engineer ----------
    fdeLang: { name: 'Lenguaje principal', terms: ['Python', 'TypeScript', 'JavaScript', 'Node.js', 'Java', 'Go', 'Golang', 'C#'] },
    integrations: { name: 'APIs e integraciones', terms: ['integraciones', 'integración', 'integrations', 'integration', 'API', 'APIs', 'REST', 'GraphQL', 'webhooks', 'SDK', 'SDKs', 'ETL', 'conectores', 'connectors', 'middleware'] },
    customerFacing: { name: 'Trabajo con clientes', terms: ['customer-facing', 'client-facing', 'de cara al cliente', 'implementaciones', 'implementación', 'implementation', 'onboarding', 'demos', 'POC', 'POCs', 'proof of concept', 'prueba de concepto', 'consultoría', 'consulting', 'pre-sales', 'preventa', 'trabajo con clientes', 'atención a clientes', 'clientes enterprise', 'enterprise customers', 'reuniones con clientes', 'customer success'] },
    appliedAi: { name: 'IA aplicada (LLMs)', terms: ['LLM', 'LLMs', 'RAG', 'agentes', 'agents', 'AI agents', 'agentes de IA', 'prompt engineering', 'OpenAI', 'Claude', 'Anthropic', 'LangChain', 'LlamaIndex', 'embeddings', 'vector database', 'base de datos vectorial', 'pgvector', 'Pinecone', 'fine-tuning', 'evals', 'IA generativa', 'generative AI', 'GenAI'] },
    onsite: { name: 'Trabajo en sitio y comunicación', terms: ['on-site', 'onsite', 'en sitio', 'viajes', 'travel', 'disponibilidad para viajar', 'presentaciones', 'presentations', 'workshops', 'talleres', 'capacitaciones', 'training', 'documentación', 'documentation'] },

    // ---------- AI Engineer ----------
    llmApis: { name: 'Modelos y APIs de LLM', terms: ['LLM', 'LLMs', 'OpenAI', 'OpenAI API', 'GPT-4', 'Anthropic', 'Claude', 'Gemini', 'Azure OpenAI', 'Bedrock', 'Amazon Bedrock', 'Vertex AI', 'Hugging Face', 'Llama 3', 'LLaMA', 'Mistral', 'Ollama', 'modelos de lenguaje', 'language models'] },
    rag: { name: 'RAG y búsqueda semántica', terms: ['RAG', 'retrieval-augmented generation', 'retrieval augmented generation', 'embeddings', 'vector database', 'vector databases', 'base de datos vectorial', 'bases de datos vectoriales', 'pgvector', 'Pinecone', 'Weaviate', 'Qdrant', 'Chroma', 'ChromaDB', 'FAISS', 'Milvus', 'LlamaIndex', 'búsqueda semántica', 'semantic search', 'reranking', 'chunking'] },
    aiAgents: { name: 'Agentes y tool calling', terms: ['agentes', 'agentes de IA', 'AI agents', 'agents', 'agentic', 'tool calling', 'tool use', 'function calling', 'LangChain', 'LangGraph', 'CrewAI', 'AutoGen', 'MCP', 'Model Context Protocol', 'multi-agent', 'multiagente', 'Agents SDK'] },
    llmEvals: { name: 'Evals y calidad de LLMs', terms: ['evals', 'evaluación de LLMs', 'LLM evaluation', 'guardrails', 'LangSmith', 'Langfuse', 'Arize', 'Phoenix', 'Ragas', 'DeepEval', 'observabilidad de LLMs', 'LLM observability', 'alucinaciones', 'hallucinations', 'red teaming', 'prompt engineering', 'ingeniería de prompts', 'prompt injection'] },
    fineTuning: { name: 'Fine-tuning', terms: ['fine-tuning', 'fine tuning', 'finetuning', 'LoRA', 'QLoRA', 'PEFT', 'RLHF', 'DPO', 'ajuste fino', 'instruction tuning', 'destilación', 'distillation'] },

    // ---------- CRM ----------
    crmPlatforms: { name: 'Plataformas CRM', terms: ['CRM', 'Salesforce', 'HubSpot', 'Zoho', 'Zoho CRM', 'Zoho One', 'Dynamics 365', 'Microsoft Dynamics', 'Pipedrive', 'Odoo', 'SugarCRM', 'Freshsales', 'Kommo', 'Bitrix24', 'Zendesk Sell', 'Creatio'] },
    crmCustomization: { name: 'Personalización y automatización del CRM', terms: ['Apex', 'Visualforce', 'Lightning Web Components', 'LWC', 'Salesforce Flow', 'Flow Builder', 'Process Builder', 'SOQL', 'Deluge', 'Zoho Creator', 'Zoho Flow', 'Blueprint', 'HubL', 'HubSpot Workflows', 'workflows de CRM', 'automatización de procesos', 'process automation', 'campos personalizados', 'custom fields', 'objetos personalizados', 'custom objects', 'layouts', 'validation rules', 'reglas de validación'] },
    crmProcesses: { name: 'Procesos comerciales', terms: ['pipeline de ventas', 'sales pipeline', 'embudo de ventas', 'sales funnel', 'funnel', 'leads', 'gestión de leads', 'lead scoring', 'oportunidades', 'opportunities', 'ciclo de ventas', 'sales cycle', 'gestión de clientes', 'customer management', 'marketing automation', 'automatización de marketing', 'email marketing', 'segmentación', 'segmentation', 'postventa', 'customer success'] },
    crmCerts: { name: 'Certificaciones de CRM', terms: ['Salesforce Certified', 'Salesforce Administrator', 'Salesforce Admin', 'Platform Developer', 'Platform App Builder', 'Trailhead', 'HubSpot Certified', 'certificación HubSpot', 'HubSpot Academy', 'Zoho Certified', 'certificación Zoho', 'Dynamics 365 Certified'] },
    dataMigration: { name: 'Migración y calidad de datos', terms: ['migración de datos', 'data migration', 'importación de datos', 'data import', 'limpieza de datos', 'data cleansing', 'data cleaning', 'deduplicación', 'deduplication', 'Data Loader', 'Data Import Wizard', 'normalización de datos', 'calidad de datos', 'data quality'] },

    // ---------- SAP ----------
    sapCore: { name: 'SAP', terms: ['SAP', 'SAP S/4HANA', 'S/4HANA', 'S4HANA', 'SAP ECC', 'SAP R/3', 'SAP ERP', 'SAP HANA', 'HANA'] },
    sapModules: { name: 'Módulos de SAP', terms: ['SAP FI', 'SAP CO', 'SAP FICO', 'SAP FI/CO', 'FI-CO', 'FI/CO', 'FICO', 'SAP MM', 'SAP SD', 'SAP PP', 'SAP PM', 'SAP QM', 'SAP WM', 'SAP EWM', 'SAP HCM', 'SAP HR', 'SuccessFactors', 'SAP Ariba', 'Ariba', 'SAP BW', 'BW/4HANA', 'SAP Basis', 'SAP TM', 'SAP CRM', 'SAP IBP'] },
    sapTech: { name: 'Desarrollo SAP', terms: ['ABAP', 'ABAP OO', 'ABAP Objects', 'Fiori', 'SAP Fiori', 'SAPUI5', 'UI5', 'CDS Views', 'CDS', 'OData', 'BAPI', 'BAPIs', 'BAdI', 'BAdIs', 'user exits', 'IDoc', 'IDocs', 'RFC', 'Smartforms', 'Adobe Forms', 'SAP BTP', 'SAP PI/PO', 'SAP CPI', 'SAP Integration Suite', 'RAP', 'ABAP RESTful'] },
    erpProcesses: { name: 'Procesos de negocio (ERP)', terms: ['order to cash', 'procure to pay', 'record to report', 'OTC', 'O2C', 'P2P', 'R2R', 'cadena de suministro', 'supply chain', 'logística', 'logistics', 'compras', 'procurement', 'facturación', 'billing', 'contabilidad', 'accounting', 'cuentas a pagar', 'cuentas a cobrar', 'accounts payable', 'accounts receivable', 'inventario', 'inventory', 'producción', 'manufacturing', 'tesorería', 'treasury'] },
    erpProjects: { name: 'Implementaciones y soporte', terms: ['implementación', 'implementaciones', 'implementation', 'rollout', 'roll-out', 'go-live', 'go live', 'puesta en marcha', 'SAP Activate', 'ASAP', 'blueprint', 'fit-gap', 'fit to standard', 'cutover', 'migración a S/4HANA', 'conversión a S/4HANA', 'AMS', 'soporte funcional', 'functional support', 'customizing', 'parametrización', 'configuración de módulos'] },
    sapCerts: { name: 'Certificaciones SAP', terms: ['SAP Certified', 'certificación SAP', 'certificado SAP', 'SAP Certified Application Associate', 'SAP Certified Development Associate', 'SAP Learning Hub'] },

    // ---------- Product Owner ----------
    poCerts: { name: 'Certificaciones de Product Owner', terms: ['PSPO', 'PSPO I', 'CSPO', 'Professional Scrum Product Owner', 'Certified Scrum Product Owner', 'SAFe POPM', 'Product Owner certificado', 'A-CSPO'] },

    // ---------- Project Manager ----------
    pmCore: { name: 'Gestión de proyectos', terms: ['gestión de proyectos', 'project management', 'planificación de proyectos', 'project planning', 'cronograma', 'cronogramas', 'project schedule', 'Gantt', 'diagrama de Gantt', 'ruta crítica', 'critical path', 'hitos', 'milestones', 'entregables', 'deliverables', 'gestión del alcance', 'scope management', 'WBS', 'EDT', 'PMO', 'portfolio management', 'gestión de portafolio'] },
    pmBudget: { name: 'Presupuesto y costos', terms: ['presupuesto', 'presupuestos', 'budget', 'budgets', 'budgeting', 'control de costos', 'gestión de costos', 'cost control', 'cost management', 'forecast', 'forecasting', 'valor ganado', 'earned value', 'EVM', 'ROI', 'business case'] },
    pmTools: { name: 'Herramientas de gestión', terms: ['MS Project', 'Microsoft Project', 'Project Online', 'Jira', 'Asana', 'monday.com', 'Smartsheet', 'Wrike', 'ClickUp', 'Trello', 'Primavera P6', 'Notion', 'Azure DevOps', 'Planner', 'Microsoft Planner'] },
    pmMethods: { name: 'Metodologías de gestión', terms: ['PMBOK', 'PMI', 'PRINCE2', 'Waterfall', 'cascada', 'metodología híbrida', 'hybrid', 'Scrum', 'Kanban', 'metodologías ágiles', 'Agile', 'Lean', 'Six Sigma'] },
    pmCerts: { name: 'Certificaciones de gestión', terms: ['PMP', 'CAPM', 'PMI-ACP', 'PRINCE2 Foundation', 'PRINCE2 Practitioner', 'Google Project Management', 'IPMA', 'PgMP'] },
    statusReporting: { name: 'Seguimiento y reportes de avance', terms: ['reportes de avance', 'informes de avance', 'status report', 'status reports', 'informes de estado', 'reporting a dirección', 'executive reporting', 'comité de dirección', 'steering committee', 'seguimiento de proyectos', 'project tracking', 'KPIs del proyecto', 'lecciones aprendidas', 'lessons learned'] },

    // ---------- Scrum Master ----------
    scrum: { name: 'Scrum y ceremonias', terms: ['Scrum', 'Scrum Master', 'ceremonias', 'ceremonias ágiles', 'daily', 'dailies', 'daily standup', 'sprint planning', 'planificación del sprint', 'sprint review', 'retrospectivas', 'retrospectiva', 'retrospectives', 'refinamiento', 'refinement'] },
    agileFrameworks: { name: 'Marcos ágiles', terms: ['Kanban', 'Scaled Agile', 'Scaled Agile Framework', 'Large-Scale Scrum', 'Lean', 'Scrumban', 'Agile', 'ágil', 'metodologías ágiles', 'transformación ágil', 'agile transformation'] },
    agileCerts: { name: 'Certificaciones ágiles', terms: ['PSM', 'PSM I', 'CSM', 'Certified ScrumMaster', 'Professional Scrum Master', 'PSPO', 'CSPO', 'ICP-ACC', 'SAFe Agilist', 'KMP', 'PMI-ACP'] },
    agileMetrics: { name: 'Métricas ágiles', terms: ['velocity', 'burndown', 'burnup', 'lead time', 'cycle time', 'throughput', 'métricas ágiles', 'agile metrics', 'cumulative flow', 'flujo acumulado'] },
    facilitation: { name: 'Facilitación y coaching', terms: ['facilitación', 'facilitation', 'facilitador', 'facilitator', 'coaching', 'agile coach', 'coach ágil', 'impedimentos', 'impediments', 'resolución de conflictos', 'conflict resolution', 'mejora continua', 'continuous improvement'] },

    // ================= Administración y oficina =================
    officeTools: { name: 'Herramientas de oficina', terms: ['Excel', 'Word', 'PowerPoint', 'Office', 'Microsoft Office', 'Microsoft 365', 'Office 365', 'Google Workspace', 'Google Sheets', 'Google Docs', 'Suite Office', 'paquete Office'] },
    excelAdvanced: { name: 'Excel avanzado', terms: ['tablas dinámicas', 'pivot tables', 'BUSCARV', 'VLOOKUP', 'BUSCARX', 'XLOOKUP', 'Power Query', 'macros', 'VBA', 'fórmulas', 'filtros avanzados', 'dashboard en Excel'] },
    erpSystems: { name: 'ERP', terms: ['SAP', 'Oracle', 'Microsoft Dynamics', 'Dynamics 365', 'Odoo', 'Sage', 'Siigo', 'Microsip', 'Profit', 'ERP', 'PeopleSoft', 'NetSuite', 'JD Edwards'] },
    calendarTools: { name: 'Agenda y colaboración', terms: ['Outlook', 'Google Calendar', 'Teams', 'Slack', 'Zoom', 'Meet', 'agenda', 'calendario', 'coordinación de reuniones'] },
    documentMgmt: { name: 'Gestión documental', terms: ['archivo', 'archivo físico', 'archivo digital', 'gestión documental', 'expedientes', 'correspondencia', 'radicación', 'SharePoint', 'digitalización', 'escaneo'] },
    bilingual: { name: 'Inglés', terms: ['inglés', 'english', 'bilingüe', 'bilingual', 'inglés avanzado', 'inglés intermedio', 'fluent', 'TOEIC', 'TOEFL'] },

    // ================= Contabilidad y finanzas =================
    accounting: { name: 'Contabilidad', terms: ['contabilidad', 'contable', 'contador', 'contadora', 'partida doble', 'libro mayor', 'libro diario', 'asientos contables', 'balance general', 'estado de resultados', 'estados financieros', 'cierre contable', 'cierre mensual', 'conciliación bancaria', 'conciliaciones', 'NIIF', 'IFRS', 'PCGA', 'accounting'] },
    taxComp: { name: 'Impuestos y cumplimiento fiscal', terms: ['impuestos', 'IVA', 'ITBMS', 'ISR', 'retenciones', 'retención', 'declaración de renta', 'declaraciones fiscales', 'DGI', 'SAT', 'Hacienda', 'AEAT', 'tributario', 'fiscal', 'tax', 'planilla de impuestos'] },
    financeAnalysis: { name: 'Análisis financiero', terms: ['análisis financiero', 'financial analysis', 'presupuesto', 'budget', 'forecast', 'proyecciones', 'flujo de caja', 'cash flow', 'márgenes', 'margen bruto', 'EBITDA', 'P&L', 'rentabilidad', 'punto de equilibrio', 'variaciones', 'valoración', 'VAN', 'TIR', 'NPV', 'IRR'] },
    auditInternal: { name: 'Auditoría y control interno', terms: ['auditoría', 'auditoria', 'audit', 'control interno', 'arqueo', 'arqueos', 'SOX', 'matriz de riesgos', 'riesgo', 'hallazgos', 'revisión de procesos', 'cumplimiento normativo'] },
    billing: { name: 'Facturación y cobranza', terms: ['facturación', 'facturación electrónica', 'facturas', 'cobros', 'cobranza', 'cuentas por cobrar', 'cuentas por pagar', 'CxP', 'CxC', 'aging', 'notas de crédito', 'e-invoicing'] },

    // ================= Personas =================
    payroll: { name: 'Nómina', terms: ['nómina', 'nomina', 'planilla', 'payroll', 'liquidación de sueldos', 'prestaciones', 'seguro social', 'CSS', 'ISR de planilla', 'deducciones', 'aguinaldo', 'vacaciones', 'liquidaciones'] },
    hrRecruiting: { name: 'Reclutamiento y selección', terms: ['reclutamiento', 'selección de personal', 'recruiting', 'talent acquisition', 'entrevistas', 'onboarding', 'descripción de puestos', 'perfiles de cargo', 'bolsa de trabajo', 'ATS de reclutamiento', 'headhunting'] },
    laborLaw: { name: 'Legislación laboral', terms: ['legislación laboral', 'código de trabajo', 'relaciones laborales', 'contratos de trabajo', 'sindicato', 'convenio colectivo', 'liquidaciones laborales', 'disciplina', 'reglamento interno'] },
    peopleDev: { name: 'Desarrollo y clima laboral', terms: ['capacitación', 'formación', 'desarrollo organizacional', 'evaluación de desempeño', 'clima laboral', 'cultura organizacional', 'plan de carrera', 'talento', 'bienestar', 'people'] },

    // ================= Compras, inventario y operaciones =================
    procurement: { name: 'Compras y proveedores', terms: ['compras', 'abastecimiento', 'procurement', 'proveedores', 'órdenes de compra', 'cotizaciones', 'licitaciones', 'negociación con proveedores', 'contratos de suministro', 'sourcing', 'homologación de proveedores'] },
    inventory: { name: 'Inventario y almacén', terms: ['inventario', 'inventarios', 'almacén', 'almacen', 'bodega', 'stock', 'kardex', 'rotación de inventario', 'WMS', 'conteo cíclico', 'toma de inventario', 'entradas y salidas'] },
    logistics: { name: 'Logística y distribución', terms: ['logística', 'logistica', 'cadena de suministro', 'supply chain', 'transporte', 'distribución', 'despacho', 'aduanas', 'importación', 'exportación', 'incoterms', 'ruteo', 'última milla', 'flota'] },
    demandPlanning: { name: 'Planificación de demanda', terms: ['planificación de demanda', 'demand planning', 'S&OP', 'MRP', 'forecast de demanda', 'programación de producción', 'plan maestro', 'planeación'] },
    qualityISO: { name: 'Calidad y normas', terms: ['ISO 9001', 'ISO 14001', 'HACCP', 'BPM', 'GMP', 'auditoría de calidad', 'no conformidades', 'acciones correctivas', '5S', 'Six Sigma', 'Lean', 'control de calidad', 'calidad'] },
    processImprove: { name: 'Mejora de procesos', terms: ['mejora continua', 'optimización de procesos', 'mapeo de procesos', 'BPMN', 'eficiencia', 'productividad', 'rediseño de procesos', 'procedimientos', 'SOP', 'manuales de proceso'] },
    maintenance: { name: 'Mantenimiento', terms: ['mantenimiento preventivo', 'mantenimiento correctivo', 'GMAO', 'equipos', 'instalaciones', 'eléctrico', 'electricidad', 'mecánica', 'refrigeración', 'planta física'] },
    productionFloor: { name: 'Producción', terms: ['producción', 'planta', 'manufactura', 'línea de producción', 'turnos', 'OEE', 'capacidad instalada', 'seguridad industrial', 'manufacturing'] },

    // ================= Dirección y gestión =================
    peopleLeadership: { name: 'Liderazgo de equipos', terms: ['liderazgo', 'lideré', 'liderazgo de equipos', 'gestión de personas', 'supervisión', 'supervisé', 'dirección de equipos', 'toma de decisiones', 'delegación', 'mentoría', 'team lead', 'jefe de', 'gerente'] },
    budgetControl: { name: 'Presupuesto y costos', terms: ['control presupuestario', 'presupuesto anual', 'centro de costos', 'reducción de costos', 'costos', 'opex', 'capex', 'rentabilidad', 'P&L', 'margen operativo'] },
    kpiReporting: { name: 'Indicadores y reportes gerenciales', terms: ['KPI', 'KPIs', 'indicadores', 'tablero de control', 'cuadro de mando', 'reportes gerenciales', 'balanced scorecard', 'OKR', 'metas', 'Power BI', 'Tableau'] },
    strategicPlanning: { name: 'Planificación estratégica', terms: ['planificación estratégica', 'plan estratégico', 'estrategia', 'análisis de mercado', 'benchmarking', 'FODA', 'SWOT', 'visión', 'misión', 'objetivos estratégicos'] },
    projectMgmt: { name: 'Gestión de proyectos', terms: ['gestión de proyectos', 'project management', 'PMI', 'PMP', 'PMO', 'cronograma', 'Gantt', 'MS Project', 'hitos', 'riesgos del proyecto', 'Prince2', 'acta de constitución', 'stakeholders'] },
    changeMgmt: { name: 'Gestión del cambio', terms: ['gestión del cambio', 'change management', 'transformación', 'implementación', 'adopción', 'resistencia al cambio', 'comunicación organizacional'] },

    // ================= Comercial y cliente =================
    salesCrm: { name: 'Ventas y CRM', terms: ['CRM', 'Salesforce', 'HubSpot', 'Zoho', 'Pipedrive', 'pipeline', 'embudo de ventas', 'prospección', 'prospeccion', 'cierre de ventas', 'cuota de ventas', 'forecast de ventas', 'oportunidades', 'leads'] },
    negotiation: { name: 'Negociación comercial', terms: ['negociación', 'negociacion', 'cierre', 'manejo de objeciones', 'propuestas comerciales', 'pricing', 'tarifas', 'contratos comerciales', 'upselling', 'cross-selling'] },
    customerService: { name: 'Atención al cliente', terms: ['atención al cliente', 'servicio al cliente', 'customer service', 'satisfacción del cliente', 'NPS', 'CSAT', 'tickets', 'SLA', 'call center', 'omnicanal', 'posventa', 'reclamos', 'quejas'] },
    retailOps: { name: 'Operación de tienda', terms: ['retail', 'tienda', 'punto de venta', 'POS', 'visual merchandising', 'cajero', 'caja', 'arqueo de caja', 'mermas', 'reposición', 'surtido', 'inventario de tienda'] },
    keyAccounts: { name: 'Gestión de cuentas clave', terms: ['key account', 'cuentas clave', 'cuentas corporativas', 'gestión de clientes', 'account management', 'renovaciones', 'fidelización', 'retención de clientes', 'customer success'] },

    // ================= Marketing y comunicación =================
    marketingDigital: { name: 'Marketing digital', terms: ['marketing digital', 'digital marketing', 'campañas', 'Meta Ads', 'Facebook Ads', 'Google Ads', 'SEM', 'SEO', 'email marketing', 'funnel', 'embudo', 'conversión', 'ROAS', 'ROI', 'performance'] },
    socialMedia: { name: 'Redes sociales', terms: ['redes sociales', 'social media', 'community manager', 'Instagram', 'TikTok', 'LinkedIn', 'Facebook', 'calendario editorial', 'engagement', 'influencers', 'contenido orgánico'] },
    contentCreation: { name: 'Creación de contenido', terms: ['copywriting', 'redacción', 'redaccion', 'guion', 'guiones', 'edición de video', 'Canva', 'Adobe', 'Photoshop', 'Illustrator', 'Premiere', 'CapCut', 'Figma', 'diseño gráfico', 'fotografía'] },
    webAnalytics: { name: 'Analítica web', terms: ['Google Analytics', 'GA4', 'Search Console', 'Meta Business Suite', 'métricas', 'informes de marketing', 'Looker Studio', 'dashboards', 'atribución'] },
    branding: { name: 'Marca y comunicación', terms: ['branding', 'identidad de marca', 'manual de marca', 'comunicación corporativa', 'relaciones públicas', 'prensa', 'storytelling', 'posicionamiento'] },

    // ================= Legal y sector público =================
    legalDraft: { name: 'Redacción y gestión legal', terms: ['contratos', 'redacción legal', 'escritos', 'demandas', 'poderes', 'actas', 'notarial', 'minutas', 'dictámenes', 'expedientes judiciales', 'términos y condiciones'] },
    legalDomain: { name: 'Áreas del derecho', terms: ['derecho civil', 'derecho mercantil', 'derecho laboral', 'derecho corporativo', 'derecho administrativo', 'litigio', 'compliance', 'asesoría legal', 'debida diligencia', 'protección de datos'] },
    publicAdmin: { name: 'Administración pública', terms: ['administración pública', 'sector público', 'contrataciones del Estado', 'contratación pública', 'presupuesto público', 'normativa', 'regulación', 'trámites', 'ventanilla', 'gobernanza'] },

    // ================= Educación y salud =================
    teaching: { name: 'Docencia', terms: ['docencia', 'docente', 'enseñanza', 'profesor', 'profesora', 'planificación didáctica', 'evaluación de aprendizajes', 'aula', 'pedagogía', 'currículo', 'estudiantes', 'clases', 'tutoría'] },
    healthCare: { name: 'Atención de pacientes', terms: ['atención al paciente', 'pacientes', 'historia clínica', 'triaje', 'signos vitales', 'enfermería', 'protocolos clínicos', 'bioseguridad', 'inyectables', 'curaciones', 'urgencias'] },
    medicalAdmin: { name: 'Gestión clínica y facturación médica', terms: ['facturación médica', 'seguros médicos', 'expedientes clínicos', 'agendamiento de citas', 'codificación CIE', 'autorizaciones', 'copagos', 'reclamaciones a aseguradoras', 'recepción de clínica'] },

    // ================= Construcción e industria =================
    construction: { name: 'Obra y construcción', terms: ['obra', 'construcción', 'presupuesto de obra', 'planos', 'AutoCAD', 'Revit', 'cubicaciones', 'supervisión de obra', 'residente de obra', 'movimiento de tierras', 'estructuras', 'instalaciones'] },
    safety: { name: 'Seguridad y salud ocupacional', terms: ['seguridad industrial', 'seguridad y salud ocupacional', 'SST', 'EPP', 'riesgos laborales', 'señalización', 'permisos de trabajo', 'matriz de riesgos', 'primeros auxilios'] },

    // ================= Hostelería y turismo =================
    hospitality: { name: 'Hotelería y restaurante', terms: ['hotelería', 'hotel', 'recepción de hotel', 'check-in', 'reservas', 'PMS', 'housekeeping', 'restaurante', 'meseros', 'servicio al huésped', 'turismo', 'atención al comensal'] }
};

const req = (group, weight) => ({ ...group, weight });

export const ROLE_REQUIREMENTS = {
    FULL_STACK: [
        req(G.jsTs, 3), req(G.frontendFw, 3), req(G.backend, 3), req(G.database, 3),
        req(G.apis, 2), req(G.git, 2), req(G.devTesting, 2), req(G.cloud, 2),
        req(G.htmlCss, 1), req(G.cicd, 1), req(G.containers, 1), req(G.auth, 1), req(G.agile, 1)
    ],
    FRONTEND: [
        req(G.jsTs, 3), req(G.frontendFw, 3), req(G.htmlCss, 3),
        req(G.frontTesting, 2), req(G.git, 2), req(G.apis, 2), req(G.a11yResponsive, 2),
        req(G.stateMgmt, 1), req(G.webPerf, 1), req(G.buildTools, 1), req(G.design, 1), req(G.agile, 1)
    ],
    BACKEND: [
        req(G.backendLang, 3), req(G.sql, 3), req(G.apis, 3),
        req(G.backendFw, 2), req(G.auth, 2), req(G.devTesting, 2), req(G.git, 2), req(G.cloud, 2),
        req(G.containers, 1), req(G.cicd, 1), req(G.nosqlCache, 1), req(G.architecture, 1)
    ],
    DATA_ENGINEER: [
        req(G.dataLang, 3), req(G.sql, 3), req(G.etl, 3),
        req(G.bigData, 2), req(G.warehouse, 2), req(G.cloudProvider, 2),
        req(G.dataModeling, 1), req(G.dataQuality, 1), req(G.git, 1), req(G.containers, 1)
    ],
    CLOUD: [
        req(G.cloudProvider, 3), req(G.iac, 3),
        req(G.containers, 2), req(G.cicd, 2), req(G.networking, 2), req(G.linux, 2),
        req(G.monitoring, 1), req(G.cloudSecurity, 1), req(G.serverless, 1), req(G.finops, 1)
    ],
    MLOPS: [
        req(G.python, 3), req(G.mlFw, 3), req(G.mlDeploy, 3),
        req(G.containers, 2), req(G.cicd, 2), req(G.cloudProvider, 2),
        req(G.mlMonitoring, 1), req(G.etl, 1), req(G.git, 1)
    ],
    QA_AUTOMATION: [
        req(G.e2eTools, 3), req(G.qaLang, 3),
        req(G.apiTesting, 2), req(G.cicd, 2), req(G.git, 2), req(G.testDesign, 2),
        req(G.unitFw, 1), req(G.bdd, 1), req(G.perfTesting, 1), req(G.testMgmt, 1), req(G.agile, 1)
    ],
    QA_MANUAL: [
        req(G.testDesign, 3), req(G.testTypes, 3),
        req(G.bugReporting, 2), req(G.testMgmt, 2), req(G.agile, 2),
        req(G.apiTesting, 1), req(G.sql, 1), req(G.a11yResponsive, 1), req(G.mobile, 1)
    ],
    AI_ENGINEER: [
        req(G.fdeLang, 3), req(G.llmApis, 3), req(G.rag, 3),
        req(G.aiAgents, 2), req(G.llmEvals, 2), req(G.apis, 2), req(G.git, 2),
        req(G.backendFw, 1), req(G.cloud, 1), req(G.containers, 1), req(G.fineTuning, 1)
    ],
    CRM: [
        req(G.crmPlatforms, 3), req(G.crmCustomization, 3),
        req(G.crmProcesses, 2), req(G.integrations, 2), req(G.dataBasic, 2),
        req(G.crmCerts, 1), req(G.dataMigration, 1), req(G.stakeholders, 1), req(G.docTools, 1)
    ],
    SAP: [
        req(G.sapCore, 3), req(G.sapModules, 3),
        req(G.erpProcesses, 2), req(G.erpProjects, 2), req(G.sapTech, 2), req(G.stakeholders, 2),
        req(G.sapCerts, 1), req(G.uat, 1), req(G.sql, 1)
    ],
    PRODUCT_OWNER: [
        req(G.backlog, 3), req(G.scrum, 3),
        req(G.stakeholders, 2), req(G.strategy, 2), req(G.uat, 2),
        req(G.poCerts, 1), req(G.metrics, 1), req(G.discovery, 1), req(G.docTools, 1)
    ],
    PROJECT_MANAGER: [
        req(G.pmCore, 3), req(G.stakeholders, 3),
        req(G.pmBudget, 2), req(G.riskMgmt, 2), req(G.pmMethods, 2), req(G.pmTools, 2), req(G.statusReporting, 2),
        req(G.pmCerts, 1), req(G.dataBasic, 1)
    ],
    // ---------- Ciberseguridad ----------
    SOC_ANALYST: [
        req(G.siem, 3), req(G.alertTriage, 3), req(G.incident, 3),
        req(G.logSources, 2), req(G.netSec, 2), req(G.threatIntel, 2), req(G.osOffice, 2),
        req(G.secScripting, 1), req(G.socCerts, 1), req(G.cloudProvider, 1)
    ],
    PENTESTER: [
        req(G.pentest, 3), req(G.webAppSec, 3), req(G.netSec, 2),
        req(G.secScripting, 2), req(G.adAttacks, 2), req(G.secReporting, 2),
        req(G.offensiveCerts, 1), req(G.ctf, 1), req(G.cloudProvider, 1), req(G.apis, 1)
    ],
    APPSEC: [
        req(G.secureDev, 3), req(G.webAppSec, 3), req(G.cicd, 3),
        req(G.backendLang, 2), req(G.threatModeling, 2), req(G.auth, 2), req(G.containerSec, 2),
        req(G.git, 1), req(G.cloudSecurity, 1), req(G.secReporting, 1)
    ],
    CLOUD_SECURITY: [
        req(G.cloudProvider, 3), req(G.cloudSecurity, 3), req(G.cspm, 2),
        req(G.iac, 2), req(G.networking, 2), req(G.containerSec, 2), req(G.monitoring, 2),
        req(G.compliance, 1), req(G.incident, 1), req(G.cloudSecCerts, 1), req(G.secScripting, 1)
    ],
    GRC: [
        req(G.compliance, 3), req(G.riskMgmt, 3),
        req(G.secPolicies, 2), req(G.audits, 2), req(G.secBase, 2),
        req(G.grcCerts, 1), req(G.privacy, 1), req(G.docTools, 1), req(G.stakeholders, 1)
    ],
    PRODUCT_MANAGER: [
        req(G.strategy, 3), req(G.metrics, 3), req(G.discovery, 3),
        req(G.backlog, 2), req(G.agile, 2),
        req(G.design, 1), req(G.stakeholders, 1), req(G.dataBasic, 1), req(G.techLiteracy, 1)
    ],
    // SDET: más desarrollador que QA. Programar y construir el framework pesa más
    // que en QA Automation, y los tests tienen que correr en el pipeline.
    SDET: [
        req(G.qaLang, 3), req(G.testFramework, 3), req(G.e2eTools, 3), req(G.cicd, 3),
        req(G.apiTesting, 2), req(G.unitFw, 2), req(G.git, 2), req(G.containers, 2),
        req(G.contractMocks, 1), req(G.perfTesting, 1), req(G.cloud, 1), req(G.sql, 1)
    ],
    // Forward Deployed Engineer: programa en serio, pero embebido con el cliente.
    FDE: [
        req(G.fdeLang, 3), req(G.integrations, 3), req(G.customerFacing, 3),
        req(G.sql, 2), req(G.cloud, 2), req(G.appliedAi, 2), req(G.git, 2),
        req(G.containers, 1), req(G.onsite, 1), req(G.frontendFw, 1)
    ],
    MOBILE: [
        req(G.mobileFw, 3), req(G.mobileLang, 3),
        req(G.apis, 2), req(G.mobileNative, 2), req(G.git, 2), req(G.mobileTesting, 2),
        req(G.mobileStores, 1), req(G.stateMgmt, 1), req(G.cicd, 1), req(G.a11yResponsive, 1), req(G.agile, 1)
    ],
    FINTECH: [
        req(G.backendLang, 3), req(G.sql, 3), req(G.finDomain, 3),
        req(G.apis, 2), req(G.auth, 2), req(G.devTesting, 2), req(G.finCompliance, 2), req(G.git, 2),
        req(G.transactions, 1), req(G.cloud, 1), req(G.containers, 1), req(G.agile, 1)
    ],
    DEVOPS_SRE: [
        req(G.cicd, 3), req(G.orchestration, 3), req(G.cloudProvider, 3),
        req(G.iac, 2), req(G.monitoring, 2), req(G.linux, 2), req(G.devopsScripting, 2),
        req(G.sre, 1), req(G.gitops, 1), req(G.networking, 1), req(G.cloudSecurity, 1)
    ],
    DATA_ANALYST: [
        req(G.sql, 3), req(G.biTools, 3), req(G.spreadsheets, 2),
        req(G.dataViz, 2), req(G.metrics, 2), req(G.python, 2),
        req(G.stats, 1), req(G.warehouse, 1), req(G.stakeholders, 1)
    ],
    DATA_SCIENTIST: [
        req(G.python, 3), req(G.mlFw, 3), req(G.stats, 3),
        req(G.sql, 2), req(G.dataScienceLibs, 2), req(G.dataViz, 2),
        req(G.nlpLlm, 1), req(G.mlDeploy, 1), req(G.bigData, 1), req(G.git, 1)
    ],
    BUSINESS_ANALYST: [
        req(G.elicitation, 3), req(G.backlog, 3),
        req(G.processModeling, 2), req(G.stakeholders, 2), req(G.dataBasic, 2), req(G.agile, 2),
        req(G.uat, 1), req(G.docTools, 1), req(G.apis, 1)
    ],
    UX_UI: [
        req(G.designTools, 3), req(G.prototyping, 3), req(G.uxResearch, 3),
        req(G.designSystem, 2), req(G.a11yResponsive, 2), req(G.portfolio, 2),
        req(G.htmlCss, 1), req(G.metrics, 1), req(G.agile, 1)
    ],
    SCRUM_MASTER: [
        req(G.scrum, 3), req(G.facilitation, 3),
        req(G.agileFrameworks, 2), req(G.agileCerts, 2), req(G.agileMetrics, 2),
        req(G.docTools, 1), req(G.stakeholders, 1)
    ],
    IT_SUPPORT: [
        req(G.helpdesk, 3), req(G.osOffice, 3),
        req(G.identity, 2), req(G.networking, 2), req(G.itsm, 2),
        req(G.hardwareIT, 1), req(G.linux, 1), req(G.cloudProvider, 1)
    ],

    // ===================== Administración y finanzas =====================
    ADMIN_ASSISTANT: [
        req(G.officeTools, 3), req(G.excelAdvanced, 3), req(G.documentMgmt, 3),
        req(G.calendarTools, 2), req(G.billing, 2), req(G.processImprove, 2),
        req(G.bilingual, 1), req(G.erpSystems, 1), req(G.peopleLeadership, 1)
    ],
    ACCOUNTING: [
        req(G.accounting, 3), req(G.excelAdvanced, 3), req(G.taxComp, 3),
        req(G.billing, 2), req(G.erpSystems, 2), req(G.auditInternal, 2),
        req(G.officeTools, 1), req(G.bilingual, 1), req(G.processImprove, 1)
    ],
    ACCOUNTING_MANAGER: [
        req(G.accounting, 3), req(G.financeAnalysis, 3), req(G.taxComp, 3),
        req(G.auditInternal, 2), req(G.budgetControl, 2), req(G.peopleLeadership, 2),
        req(G.erpSystems, 2), req(G.kpiReporting, 1), req(G.excelAdvanced, 1), req(G.bilingual, 1)
    ],
    FINANCE_ANALYST: [
        req(G.financeAnalysis, 3), req(G.excelAdvanced, 3), req(G.accounting, 2),
        req(G.budgetControl, 2), req(G.kpiReporting, 2), req(G.erpSystems, 2),
        req(G.auditInternal, 1), req(G.strategicPlanning, 1), req(G.bilingual, 1), req(G.python, 1)
    ],
    FINANCE_MANAGER: [
        req(G.financeAnalysis, 3), req(G.budgetControl, 3), req(G.peopleLeadership, 3),
        req(G.kpiReporting, 2), req(G.strategicPlanning, 2), req(G.accounting, 2),
        req(G.auditInternal, 2), req(G.erpSystems, 1), req(G.negotiation, 1), req(G.bilingual, 1)
    ],
    PAYROLL_HR: [
        req(G.payroll, 3), req(G.laborLaw, 3), req(G.hrRecruiting, 2),
        req(G.officeTools, 2), req(G.excelAdvanced, 2), req(G.peopleDev, 2),
        req(G.erpSystems, 1), req(G.documentMgmt, 1), req(G.bilingual, 1)
    ],
    HR_MANAGER: [
        req(G.hrRecruiting, 3), req(G.peopleLeadership, 3), req(G.peopleDev, 3),
        req(G.laborLaw, 2), req(G.payroll, 2), req(G.kpiReporting, 2),
        req(G.changeMgmt, 1), req(G.strategicPlanning, 1), req(G.bilingual, 1)
    ],
    RECRUITER: [
        req(G.hrRecruiting, 3), req(G.peopleLeadership, 2), req(G.peopleDev, 2),
        req(G.officeTools, 2), req(G.kpiReporting, 2), req(G.laborLaw, 1),
        req(G.bilingual, 1), req(G.socialMedia, 1), req(G.negotiation, 1)
    ],

    // ===================== Operaciones y cadena de suministro =====================
    PROCUREMENT: [
        req(G.procurement, 3), req(G.negotiation, 3), req(G.erpSystems, 2),
        req(G.excelAdvanced, 2), req(G.budgetControl, 2), req(G.inventory, 2),
        req(G.logistics, 1), req(G.qualityISO, 1), req(G.bilingual, 1)
    ],
    LOGISTICS: [
        req(G.logistics, 3), req(G.inventory, 3), req(G.excelAdvanced, 2),
        req(G.erpSystems, 2), req(G.demandPlanning, 2), req(G.processImprove, 2),
        req(G.safety, 1), req(G.kpiReporting, 1), req(G.bilingual, 1)
    ],
    WAREHOUSE: [
        req(G.inventory, 3), req(G.logistics, 2), req(G.peopleLeadership, 2),
        req(G.officeTools, 2), req(G.safety, 2), req(G.qualityISO, 1),
        req(G.processImprove, 1), req(G.erpSystems, 1)
    ],
    SUPPLY_CHAIN: [
        req(G.logistics, 3), req(G.demandPlanning, 3), req(G.procurement, 2),
        req(G.inventory, 2), req(G.kpiReporting, 2), req(G.excelAdvanced, 2),
        req(G.erpSystems, 2), req(G.strategicPlanning, 1), req(G.bilingual, 1), req(G.python, 1)
    ],
    OPERATIONS_MANAGER: [
        req(G.peopleLeadership, 3), req(G.processImprove, 3), req(G.kpiReporting, 3),
        req(G.budgetControl, 2), req(G.logistics, 2), req(G.qualityISO, 2),
        req(G.projectMgmt, 1), req(G.changeMgmt, 1), req(G.excelAdvanced, 1), req(G.bilingual, 1)
    ],
    QUALITY_MANAGER: [
        req(G.qualityISO, 3), req(G.auditInternal, 3), req(G.processImprove, 2),
        req(G.peopleLeadership, 2), req(G.kpiReporting, 2), req(G.safety, 1),
        req(G.productionFloor, 1), req(G.excelAdvanced, 1), req(G.bilingual, 1)
    ],
    PRODUCTION: [
        req(G.productionFloor, 3), req(G.peopleLeadership, 3), req(G.safety, 2),
        req(G.processImprove, 2), req(G.qualityISO, 2), req(G.kpiReporting, 1),
        req(G.maintenance, 1), req(G.inventory, 1)
    ],
    MAINTENANCE: [
        req(G.maintenance, 3), req(G.safety, 3), req(G.processImprove, 2),
        req(G.productionFloor, 2), req(G.officeTools, 1), req(G.kpiReporting, 1),
        req(G.inventory, 1), req(G.excelAdvanced, 1)
    ],

    // ===================== Dirección =====================
    GENERAL_MANAGER: [
        req(G.peopleLeadership, 3), req(G.strategicPlanning, 3), req(G.kpiReporting, 3),
        req(G.budgetControl, 3), req(G.financeAnalysis, 2), req(G.changeMgmt, 2),
        req(G.projectMgmt, 1), req(G.negotiation, 1), req(G.bilingual, 1)
    ],
    PROJECT_MANAGER_BIZ: [
        req(G.projectMgmt, 3), req(G.peopleLeadership, 3), req(G.kpiReporting, 2),
        req(G.budgetControl, 2), req(G.changeMgmt, 2), req(G.excelAdvanced, 2),
        req(G.strategicPlanning, 1), req(G.negotiation, 1), req(G.bilingual, 1)
    ],

    // ===================== Comercial y cliente =====================
    SALES_REP: [
        req(G.salesCrm, 3), req(G.negotiation, 3), req(G.customerService, 2),
        req(G.kpiReporting, 2), req(G.officeTools, 2), req(G.excelAdvanced, 1),
        req(G.bilingual, 1), req(G.marketingDigital, 1)
    ],
    SALES_MANAGER: [
        req(G.salesCrm, 3), req(G.peopleLeadership, 3), req(G.negotiation, 3),
        req(G.kpiReporting, 2), req(G.budgetControl, 2), req(G.keyAccounts, 2),
        req(G.strategicPlanning, 1), req(G.excelAdvanced, 1), req(G.bilingual, 1)
    ],
    KEY_ACCOUNT: [
        req(G.keyAccounts, 3), req(G.salesCrm, 3), req(G.negotiation, 2),
        req(G.customerService, 2), req(G.kpiReporting, 2), req(G.officeTools, 1),
        req(G.bilingual, 1), req(G.excelAdvanced, 1)
    ],
    CUSTOMER_SERVICE: [
        req(G.customerService, 3), req(G.officeTools, 3), req(G.salesCrm, 2),
        req(G.calendarTools, 2), req(G.kpiReporting, 2), req(G.billing, 1),
        req(G.bilingual, 1), req(G.retailOps, 1)
    ],
    CALL_CENTER: [
        req(G.customerService, 3), req(G.officeTools, 3), req(G.kpiReporting, 2),
        req(G.calendarTools, 2), req(G.negotiation, 1), req(G.bilingual, 1),
        req(G.salesCrm, 1)
    ],
    RETAIL_MANAGER: [
        req(G.retailOps, 3), req(G.peopleLeadership, 3), req(G.inventory, 3),
        req(G.kpiReporting, 2), req(G.customerService, 2), req(G.budgetControl, 2),
        req(G.excelAdvanced, 1), req(G.bilingual, 1)
    ],

    // ===================== Marketing y comunicación =====================
    MARKETING_DIGITAL: [
        req(G.marketingDigital, 3), req(G.webAnalytics, 3), req(G.contentCreation, 2),
        req(G.socialMedia, 2), req(G.kpiReporting, 2), req(G.branding, 2),
        req(G.officeTools, 1), req(G.excelAdvanced, 1), req(G.bilingual, 1)
    ],
    COMMUNITY_MANAGER: [
        req(G.socialMedia, 3), req(G.contentCreation, 3), req(G.branding, 2),
        req(G.webAnalytics, 2), req(G.marketingDigital, 2), req(G.customerService, 1),
        req(G.bilingual, 1), req(G.officeTools, 1)
    ],
    CONTENT_CREATOR: [
        req(G.contentCreation, 3), req(G.socialMedia, 2), req(G.branding, 2),
        req(G.marketingDigital, 2), req(G.webAnalytics, 1), req(G.bilingual, 1),
        req(G.officeTools, 1), req(G.projectMgmt, 1)
    ],

    // ===================== Legal y sector público =====================
    LEGAL_ASSISTANT: [
        req(G.legalDraft, 3), req(G.documentMgmt, 3), req(G.officeTools, 3),
        req(G.legalDomain, 2), req(G.calendarTools, 2), req(G.bilingual, 1),
        req(G.publicAdmin, 1)
    ],
    LAWYER: [
        req(G.legalDraft, 3), req(G.legalDomain, 3), req(G.negotiation, 2),
        req(G.auditInternal, 2), req(G.officeTools, 2), req(G.peopleLeadership, 1),
        req(G.bilingual, 1), req(G.publicAdmin, 1)
    ],
    PUBLIC_ADMIN: [
        req(G.publicAdmin, 3), req(G.documentMgmt, 3), req(G.officeTools, 3),
        req(G.legalDomain, 2), req(G.kpiReporting, 2), req(G.processImprove, 1),
        req(G.budgetControl, 1), req(G.bilingual, 1)
    ],

    // ===================== Educación y salud =====================
    TEACHER: [
        req(G.teaching, 3), req(G.officeTools, 3), req(G.calendarTools, 2),
        req(G.peopleLeadership, 2), req(G.processImprove, 1), req(G.bilingual, 1),
        req(G.kpiReporting, 1)
    ],
    NURSE: [
        req(G.healthCare, 3), req(G.safety, 2), req(G.medicalAdmin, 2),
        req(G.officeTools, 2), req(G.customerService, 2), req(G.peopleDev, 1),
        req(G.bilingual, 1)
    ],
    MEDICAL_ASSISTANT: [
        req(G.medicalAdmin, 3), req(G.healthCare, 2), req(G.officeTools, 3),
        req(G.customerService, 2), req(G.calendarTools, 2), req(G.billing, 1),
        req(G.bilingual, 1)
    ],

    // ===================== Construcción e industria =====================
    CIVIL_ENGINEER: [
        req(G.construction, 3), req(G.projectMgmt, 3), req(G.safety, 2),
        req(G.budgetControl, 2), req(G.officeTools, 2), req(G.peopleLeadership, 2),
        req(G.qualityISO, 1), req(G.bilingual, 1)
    ],
    SITE_SUPERVISOR: [
        req(G.construction, 3), req(G.safety, 3), req(G.peopleLeadership, 3),
        req(G.projectMgmt, 2), req(G.inventory, 1), req(G.officeTools, 1),
        req(G.qualityISO, 1)
    ],

    // ===================== Hostelería =====================
    HOTEL: [
        req(G.hospitality, 3), req(G.customerService, 3), req(G.calendarTools, 2),
        req(G.officeTools, 2), req(G.bilingual, 2), req(G.peopleLeadership, 1),
        req(G.retailOps, 1)
    ]
};

/**
 * Habilidades blandas, con sinónimos en español y en inglés.
 * Se muestran como referencia: no suman al puntaje.
 */
export const SOFT_SKILLS = [
    { name: 'Comunicación', terms: ['comunicación', 'communication', 'comunicar', 'comunicativo', 'presentaciones', 'presentations'] },
    { name: 'Trabajo en equipo', terms: ['trabajo en equipo', 'teamwork', 'team player', 'colaboración', 'collaboration', 'colaborativo', 'colaboré', 'colaboro', 'colaborar', 'equipo', 'equipos', 'equipos multidisciplinarios', 'cross-functional', 'multidisciplinario'] },
    { name: 'Resolución de problemas', terms: ['resolución de problemas', 'problem solving', 'problem-solving', 'resolver problemas', 'solución de problemas'] },
    { name: 'Liderazgo', terms: ['liderazgo', 'leadership', 'lideré', 'líder', 'lead', 'mentoring', 'mentoría', 'mentor', 'coordiné', 'coordinación'] },
    { name: 'Adaptabilidad', terms: ['adaptabilidad', 'adaptability', 'flexibilidad', 'flexibility', 'adaptación'] },
    { name: 'Aprendizaje continuo', terms: ['aprendizaje continuo', 'continuous learning', 'autodidacta', 'self-taught', 'ganas de aprender', 'eager to learn'] },
    { name: 'Proactividad', terms: ['proactividad', 'proactivo', 'proactiva', 'proactive', 'iniciativa', 'initiative'] },
    { name: 'Pensamiento crítico', terms: ['pensamiento crítico', 'critical thinking', 'pensamiento analítico', 'analytical', 'analítico', 'analítica'] },
    { name: 'Organización', terms: ['organización', 'organizado', 'organized', 'gestión del tiempo', 'time management', 'planificación'] },
    { name: 'Empatía', terms: ['empatía', 'empathy', 'empático'] },
    { name: 'Creatividad', terms: ['creatividad', 'creativity', 'creativo', 'creative'] },
    { name: 'Orientación al cliente', terms: ['orientación al cliente', 'customer focus', 'atención al cliente', 'customer service', 'cliente', 'clientes'] }
];
