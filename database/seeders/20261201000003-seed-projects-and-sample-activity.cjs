'use strict';

const fs = require('fs');
const path = require('path');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const [categories] = await queryInterface.sequelize.query('SELECT id, slug FROM categories');
    const [languages] = await queryInterface.sequelize.query('SELECT id, slug, name FROM programming_languages');
    const [users] = await queryInterface.sequelize.query('SELECT id, email FROM users');

    const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.id]));
    const langMap = Object.fromEntries(languages.map((l) => [l.slug, l.id]));
    const userMap = Object.fromEntries(users.map((u) => [u.email, u.id]));

    const demoUploadDir = path.resolve(__dirname, '../../uploads/projects/demo');
    if (!fs.existsSync(demoUploadDir)) {
      fs.mkdirSync(demoUploadDir, { recursive: true });
    }

    const sampleProjects = [
      // C
      {
        code: 'TXP-C-001',
        title: 'Student Management System in C',
        slug: 'student-management-system-c',
        lang: 'c',
        cat: 'mini-projects',
        type: 'MINI',
        difficulty: 'BEGINNER',
        featured: false,
        trending: true,
        short: 'Console-based student record, attendance, and CGPA tracking system built in ANSI C using binary file handling.',
        tech: { FRONTEND: ['CLI Menu UI'], BACKEND: ['ANSI C', 'File Streams'], DATABASE: ['Binary .dat Files'], TOOL: ['GCC', 'Code::Blocks'] },
        modules: ['Student Enrollment', 'Marks & Grade Calculator', 'Attendance Register', 'Search & Sort Records', 'Binary File Persistence'],
        prices: [799, 1999, 3499],
      },
      {
        code: 'TXP-C-002',
        title: 'Library Management System in C',
        slug: 'library-management-system-c',
        lang: 'c',
        cat: 'systems-desktop',
        type: 'MINI',
        difficulty: 'BEGINNER',
        featured: false,
        trending: false,
        short: 'Efficient library book cataloging, issue/return tracking, and late fine calculation system implemented in C.',
        tech: { FRONTEND: ['Terminal UI'], BACKEND: ['C Programming', 'Structs & Pointers'], DATABASE: ['Structured File DB'], TOOL: ['GCC', 'VS Code'] },
        modules: ['Book Inventory', 'Member Registry', 'Issue & Return Ledger', 'Fine Calculation', 'Admin Passcode Auth'],
        prices: [799, 1999, 3499],
      },
      // C++
      {
        code: 'TXP-CPP-001',
        title: 'Banking Management System in C++',
        slug: 'banking-management-system-cpp',
        lang: 'cpp',
        cat: 'systems-desktop',
        type: 'MINI',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: true,
        short: 'Object-oriented banking operations simulator with account creation, deposits, withdrawals, and transaction logs in C++.',
        tech: { FRONTEND: ['OOP Console'], BACKEND: ['C++17', 'Classes & Inheritance'], DATABASE: ['fstream Binary Store'], TOOL: ['G++', 'MinGW'] },
        modules: ['Account Opening & KYC', 'Deposit & Withdrawal Engine', 'Balance Inquiry', 'PIN Security', 'Mini Statement Log'],
        prices: [899, 2199, 3999],
      },
      {
        code: 'TXP-CPP-002',
        title: 'Inventory Management System in C++',
        slug: 'inventory-management-system-cpp',
        lang: 'cpp',
        cat: 'systems-desktop',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: false,
        short: 'Retail stock control, supplier ledger, GST billing, and low-stock alert application written using C++ STL.',
        tech: { FRONTEND: ['CLI Dashboard'], BACKEND: ['C++ STL', 'Vectors & Maps'], DATABASE: ['CSV / Binary Files'], TOOL: ['G++', 'CMake'] },
        modules: ['Product SKU Catalog', 'Supplier Management', 'Stock In/Out Ledger', 'GST Invoice Print', 'Low Stock Alerts'],
        prices: [999, 2299, 4199],
      },
      // JAVA
      {
        code: 'TXP-JAVA-001',
        title: 'College Management System (Java + MySQL)',
        slug: 'college-management-system-java',
        lang: 'java',
        cat: 'final-year-projects',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: true,
        short: 'Multi-role campus administration platform covering admissions, timetable, attendance, fees, and exam results.',
        tech: { FRONTEND: ['JSP', 'Bootstrap 5'], BACKEND: ['Java Spring Boot', 'Spring Security'], DATABASE: ['MySQL 8'], TOOL: ['Maven', 'IntelliJ IDEA'] },
        modules: ['Admissions & Student Directory', 'Department & Faculty Portal', 'Attendance & Timetable', 'Fee Receipt Module', 'Exam Result Publishing'],
        prices: [1299, 2999, 5499],
      },
      {
        code: 'TXP-JAVA-002',
        title: 'Hospital Management System in Java',
        slug: 'hospital-management-system-java',
        lang: 'java',
        cat: 'major-projects',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: true,
        short: 'Patient registration, OPD appointment scheduling, ward bed allocation, pharmacy billing, and lab reports in Java.',
        tech: { FRONTEND: ['Thymeleaf', 'HTML5/CSS3'], BACKEND: ['Java 17', 'Spring Boot', 'JPA'], DATABASE: ['MySQL 8'], TOOL: ['Maven', 'Eclipse'] },
        modules: ['Patient Registration', 'Doctor Scheduling', 'OPD/IPD Billing', 'Pharmacy Stock', 'Diagnostic Report Upload'],
        prices: [1199, 2699, 4999],
      },
      {
        code: 'TXP-JAVA-003',
        title: 'Online Examination System in Java',
        slug: 'online-examination-system-java',
        lang: 'java',
        cat: 'web-applications',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: false,
        short: 'Timed MCQ test engine with randomized question banks, negative marking rules, auto-grading, and analytics.',
        tech: { FRONTEND: ['JSP', 'JavaScript'], BACKEND: ['Java Servlets', 'JDBC'], DATABASE: ['MySQL 8'], TOOL: ['Apache Tomcat', 'NetBeans'] },
        modules: ['Question Bank Manager', 'Timed Exam Runner', 'Auto Evaluation Engine', 'Scorecard PDF Export', 'Role-based Admin'],
        prices: [999, 2499, 4499],
      },
      // PYTHON
      {
        code: 'TXP-PY-001',
        title: 'Face Recognition Attendance System',
        slug: 'face-recognition-attendance-system-python',
        lang: 'python',
        cat: 'final-year-projects',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: true,
        short: 'Real-time webcam face detection and recognition attendance logger with Flask dashboard and CSV/Excel exports.',
        tech: { FRONTEND: ['HTML5', 'Tailwind CSS'], BACKEND: ['Python 3.11', 'Flask'], DATABASE: ['SQLite / MySQL'], LIBRARY: ['OpenCV', 'face_recognition', 'Pandas'] },
        modules: ['Face Dataset Enrollment', 'LBPH/Embedding Recognition', 'Live Camera Attendance', 'Duplicate Entry Prevention', 'Monthly Attendance Reports'],
        prices: [1499, 3299, 5999],
      },
      {
        code: 'TXP-PY-002',
        title: 'AI Resume Analyzer & Job Matcher',
        slug: 'ai-resume-analyzer-python',
        lang: 'python',
        cat: 'ai-machine-learning',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: true,
        short: 'NLP-powered PDF resume parser that extracts skills, calculates ATS match score, and suggests role improvements.',
        tech: { FRONTEND: ['Streamlit / React'], BACKEND: ['Python', 'FastAPI'], DATABASE: ['PostgreSQL / MySQL'], LIBRARY: ['spaCy', 'PyPDF2', 'Scikit-learn'] },
        modules: ['PDF Resume Parser', 'Skill Entity Extractor', 'TF-IDF Job Matching', 'ATS Score Breakdown', 'Recommendation Report'],
        prices: [1299, 2999, 5499],
      },
      {
        code: 'TXP-PY-003',
        title: 'Student Performance Prediction System',
        slug: 'student-performance-prediction-python',
        lang: 'python',
        cat: 'ai-machine-learning',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: false,
        short: 'Supervised ML classification and regression web app predicting semester scores and early academic risk factors.',
        tech: { FRONTEND: ['Bootstrap 5', 'Chart.js'], BACKEND: ['Python Flask'], DATABASE: ['MySQL'], LIBRARY: ['Scikit-learn', 'Pandas', 'NumPy'] },
        modules: ['Dataset Preprocessing', 'Random Forest Model', 'Risk Prediction Form', 'Feature Importance Charts', 'Batch CSV Scoring'],
        prices: [999, 2499, 4499],
      },
      // PHP
      {
        code: 'TXP-PHP-001',
        title: 'Multi-Vendor E-commerce Website in PHP',
        slug: 'ecommerce-website-php',
        lang: 'php',
        cat: 'web-applications',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: true,
        short: 'Complete online shopping portal with product categories, cart, coupons, order tracking, and admin inventory control.',
        tech: { FRONTEND: ['Bootstrap 5', 'jQuery'], BACKEND: ['PHP 8.2 (PDO)'], DATABASE: ['MySQL 8'], TOOL: ['XAMPP', 'Apache'] },
        modules: ['Product Catalog & Search', 'Shopping Cart & Coupons', 'Checkout & Order History', 'Vendor/Admin Dashboard', 'Sales Summary'],
        prices: [999, 2499, 4999],
      },
      {
        code: 'TXP-PHP-002',
        title: 'Hospital Management System in PHP',
        slug: 'hospital-management-system-php',
        lang: 'php',
        cat: 'major-projects',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: false,
        short: 'Clinic and hospital portal for doctor appointments, patient prescriptions, billing receipts, and staff management.',
        tech: { FRONTEND: ['Bootstrap 5', 'DataTables'], BACKEND: ['PHP 8', 'PDO'], DATABASE: ['MySQL'], TOOL: ['XAMPP'] },
        modules: ['Doctor & Patient Portals', 'Appointment Calendar', 'E-Prescription Builder', 'Invoice & Billing', 'Department Directory'],
        prices: [999, 2399, 4599],
      },
      {
        code: 'TXP-PHP-003',
        title: 'Online Food Ordering System in PHP',
        slug: 'online-food-ordering-system-php',
        lang: 'php',
        cat: 'mini-projects',
        type: 'MINI',
        difficulty: 'BEGINNER',
        featured: false,
        trending: false,
        short: 'Restaurant menu browsing, customizable cart items, order status tracking, and kitchen order management in PHP.',
        tech: { FRONTEND: ['HTML5', 'CSS3', 'Bootstrap'], BACKEND: ['PHP 8'], DATABASE: ['MySQL'], TOOL: ['XAMPP'] },
        modules: ['Menu & Cuisine Filter', 'Cart & Order Checkout', 'Live Order Status', 'Kitchen Admin Panel', 'Daily Sales Report'],
        prices: [899, 2199, 3999],
      },
      // REACT / NODE / MERN
      {
        code: 'TXP-MERN-001',
        title: 'Enterprise CRM System (React + Node.js)',
        slug: 'crm-system-react-node',
        lang: 'mern-stack',
        cat: 'final-year-projects',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: true,
        short: 'Full-stack B2B CRM with Kanban deal pipelines, lead scoring, follow-up reminders, and role-based team analytics.',
        tech: { FRONTEND: ['React 18', 'Tailwind CSS', 'Recharts'], BACKEND: ['Node.js', 'Express.js', 'JWT'], DATABASE: ['MySQL / MongoDB'], TOOL: ['Vite'] },
        modules: ['Lead Capture & Assignment', 'Kanban Deal Pipeline', 'Activity & Call Timeline', 'Email Task Reminders', 'Revenue Analytics'],
        prices: [1499, 3499, 6499],
      },
      {
        code: 'TXP-MERN-002',
        title: 'Campus & Tech Job Portal (React + Node.js)',
        slug: 'job-portal-react-node',
        lang: 'react-js',
        cat: 'web-applications',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: true,
        short: 'Recruitment marketplace with candidate resume uploads, recruiter job posting, applicant filtering, and status alerts.',
        tech: { FRONTEND: ['React.js', 'Tailwind CSS', 'React Query'], BACKEND: ['Node.js', 'Express', 'Multer'], DATABASE: ['MySQL 8'], TOOL: ['Vite'] },
        modules: ['Candidate Profile & Resume', 'Job Search & Filters', 'One-Click Applications', 'Recruiter Shortlisting', 'Interview Scheduler'],
        prices: [1299, 2999, 5499],
      },
      {
        code: 'TXP-NODE-003',
        title: 'Collaborative Task Management System',
        slug: 'task-management-system-react-node',
        lang: 'node-js',
        cat: 'web-applications',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: false,
        short: 'Agile sprint board with workspaces, task priorities, comments, time tracking, and workload charts.',
        tech: { FRONTEND: ['React 18', 'Tailwind CSS'], BACKEND: ['Node.js', 'Express.js', 'Sequelize'], DATABASE: ['MySQL'], TOOL: ['REST API'] },
        modules: ['Project Workspaces', 'Kanban Task Board', 'Priority & Due Alerts', 'Team Comments', 'Sprint Velocity Chart'],
        prices: [999, 2499, 4999],
      },
      {
        code: 'TXP-MERN-004',
        title: 'Smart Hotel Booking System (React + Node.js)',
        slug: 'hotel-booking-system-react-node',
        lang: 'mern-stack',
        cat: 'final-year-projects',
        type: 'FINAL_YEAR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: true,
        short: 'Room availability search, dynamic seasonal pricing, booking calendar, and front-desk check-in management.',
        tech: { FRONTEND: ['React 18', 'Tailwind CSS'], BACKEND: ['Node.js', 'Express.js'], DATABASE: ['MySQL 8'], TOOL: ['Razorpay Test Mode'] },
        modules: ['Room Inventory & Gallery', 'Date Availability Engine', 'Online Reservation', 'GST Billing Receipt', 'Housekeeping Status'],
        prices: [1199, 2799, 4999],
      },
      // FLUTTER
      {
        code: 'TXP-FLT-001',
        title: 'Food Delivery Mobile App (Flutter)',
        slug: 'food-delivery-app-flutter',
        lang: 'flutter',
        cat: 'mobile-applications',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: true,
        short: 'Cross-platform customer and delivery partner Flutter app with restaurant discovery, live cart, and order tracking UI.',
        tech: { FRONTEND: ['Flutter 3', 'Dart', 'Provider/Riverpod'], BACKEND: ['Node.js REST / Firebase'], DATABASE: ['Cloud Firestore / MySQL'], TOOL: ['Android Studio'] },
        modules: ['Restaurant & Dish Discovery', 'Cart & Address Book', 'Order Tracking Timeline', 'Rating & Reviews', 'Admin Menu Sync'],
        prices: [1499, 3499, 5999],
      },
      {
        code: 'TXP-FLT-002',
        title: 'Personal Expense Tracker App (Flutter)',
        slug: 'expense-tracker-flutter',
        lang: 'flutter',
        cat: 'mobile-applications',
        type: 'MINI',
        difficulty: 'BEGINNER',
        featured: false,
        trending: false,
        short: 'Clean Material 3 budgeting app with daily expense categories, monthly budget limits, and pie chart breakdowns.',
        tech: { FRONTEND: ['Flutter', 'Dart', 'fl_chart'], BACKEND: ['Local SQLite / REST'], DATABASE: ['SQLite (sqflite)'], TOOL: ['VS Code'] },
        modules: ['Income & Expense Entry', 'Category Budgets', 'Monthly Analytics Charts', 'CSV Export', 'Dark/Light Theme'],
        prices: [899, 2199, 3999],
      },
      // AI / ML
      {
        code: 'TXP-AIML-001',
        title: 'Hybrid Product Recommendation System',
        slug: 'recommendation-system-ai-ml',
        lang: 'ai-ml',
        cat: 'ai-machine-learning',
        type: 'FINAL_YEAR',
        difficulty: 'ADVANCED',
        featured: true,
        trending: false,
        short: 'Collaborative + content-based filtering recommendation engine with Flask API and evaluation metrics (RMSE/Precision@K).',
        tech: { FRONTEND: ['React / Flask UI'], BACKEND: ['Python', 'Flask'], DATABASE: ['MySQL / CSV'], LIBRARY: ['Scikit-learn', 'Surprise', 'Pandas'] },
        modules: ['User-Item Matrix Builder', 'Cosine Similarity Engine', 'SVD Collaborative Model', 'Cold-Start Handler', 'Model Evaluation Notebook'],
        prices: [1299, 2999, 5499],
      },
      {
        code: 'TXP-AIML-002',
        title: 'Fake News Detection Using NLP & ML',
        slug: 'fake-news-detection-ai-ml',
        lang: 'ai-ml',
        cat: 'ai-machine-learning',
        type: 'MAJOR',
        difficulty: 'INTERMEDIATE',
        featured: false,
        trending: true,
        short: 'Text classification pipeline comparing Logistic Regression, PassiveAggressive, and Naive Bayes on news articles.',
        tech: { FRONTEND: ['HTML5', 'Tailwind CSS'], BACKEND: ['Python Flask'], DATABASE: ['SQLite'], LIBRARY: ['NLTK', 'TF-IDF', 'Scikit-learn'] },
        modules: ['Text Cleaning & Lemmatization', 'TF-IDF Vectorizer', 'Multi-Model Trainer', 'Confidence Score UI', 'Confusion Matrix Report'],
        prices: [999, 2499, 4499],
      },
    ];

    const projectRows = sampleProjects.map((p) => ({
      project_code: p.code,
      title: p.title,
      slug: p.slug,
      short_description: p.short,
      full_description: `${p.short}\n\nThis complete college-ready software package is engineered by TechXSolutions Academy following clean modular architecture, validated database schemas, and academic report standards required by Gujarat Technological University (GTU) and Indian engineering universities.\n\nIncludes clearly structured source code, database script, presentation slides, abstract, and installation steps.`,
      abstract: `Abstract: ${p.title} addresses real-world operational bottlenecks by automating core workflows using ${Object.values(p.tech).flat().join(', ')}. The system eliminates manual record-keeping errors, enforces role-based access, and provides structured reporting suitable for BCA, MCA, B.Tech, and BE software submissions.`,
      category_id: catMap[p.cat],
      language_id: langMap[p.lang],
      difficulty: p.difficulty,
      project_type: p.type,
      status: 'PUBLISHED',
      is_featured: p.featured,
      is_trending: p.trending,
      thumbnail_url: `/api/public/media/project-thumb/${p.slug}.svg`,
      architecture_diagram_url: `/api/public/media/diagram/${p.slug}-arch.svg`,
      er_diagram_url: `/api/public/media/diagram/${p.slug}-er.svg`,
      problem_statement: `Traditional manual or fragmented tools used in academic demonstrations lack structured validation, auditability, and clean modular separation. ${p.title} solves this by implementing an end-to-end software workflow with reliable persistence and responsive UI.`,
      objectives: JSON.stringify([
        `Design and implement a modular ${p.title} with clean separation of concerns.`,
        'Ensure data integrity using normalized database structures and input validation.',
        'Provide complete academic documentation, ER diagrams, and viva presentation slides.',
      ]),
      key_features: JSON.stringify(p.modules.map((m) => `${m} with full validation & reporting`)),
      modules: JSON.stringify(p.modules),
      database_info: `Normalized relational/structured data store designed for ${p.title} with primary keys, foreign key constraints, and sample seed records.`,
      architecture_summary: 'Layered MVC / Modular Client-Server architecture separating presentation, business rules, and data access.',
      hardware_requirements: 'Processor: Intel i3 / Ryzen 3 or higher | RAM: 4 GB minimum (8 GB recommended) | Storage: 2 GB free disk space.',
      software_requirements: `Runtime & Tools: ${Object.values(p.tech).flat().join(', ')} | OS: Windows 10/11, Ubuntu Linux, or macOS.`,
      installation_requirements: 'Step-by-step setup guide included in README and Installation PDF. Average local setup time: 15-20 minutes.',
      deliverables_summary: JSON.stringify([
        'Complete Source Code Archive (Demonstration Package)',
        'Database Schema & Seed Script',
        'Formatted Project Report / Documentation PDF',
        'Viva-Ready PowerPoint Presentation (PPT)',
        'Project Abstract & Installation Guide',
      ]),
      documentation_info: '45-60 page structured academic project report template covering Introduction, SRS, System Design, DFD/ER Diagrams, Implementation, and Testing.',
      ppt_info: '18-22 slide editable presentation deck covering Problem Statement, Objectives, Architecture, Tech Stack, Screenshots, and Conclusion.',
      source_code_info: 'Cleanly commented modular codebase with configuration template (.env.example / config file) and sample dataset.',
      demo_available: true,
      sales_count: p.featured ? 42 : p.trending ? 24 : 11,
      view_count: p.featured ? 380 : 145,
      seo_title: `${p.title} | Source Code, PPT & Documentation - TechX ProjectHub`,
      seo_description: p.short,
      seo_keywords: `${p.title}, ${p.lang} college project, source code, documentation, Gujarat final year project`,
      created_by: userMap['admin@techxprojecthub.in'],
      created_at: now,
      updated_at: now,
    }));

    await queryInterface.bulkInsert('projects', projectRows);

    const [insertedProjects] = await queryInterface.sequelize.query('SELECT id, slug, title, project_code FROM projects');
    const projBySlug = Object.fromEntries(insertedProjects.map((p) => [p.slug, p]));

    const techRows = [];
    const imgRows = [];
    const videoRows = [];
    const fileRows = [];
    const pkgRows = [];

    // Create actual demonstration files on disk so secure download & ZIP bundle work cleanly
    const demoReadmePath = path.join(demoUploadDir, 'DEMO_PROJECT_README.txt');
    const demoSqlPath = path.join(demoUploadDir, 'DEMO_SCHEMA.sql');
    const demoAbstractPath = path.join(demoUploadDir, 'DEMO_ABSTRACT.txt');
    const demoPptNotePath = path.join(demoUploadDir, 'DEMO_PPT_OUTLINE.txt');
    const demoDocPath = path.join(demoUploadDir, 'DEMO_DOCUMENTATION.txt');
    const demoInstallPath = path.join(demoUploadDir, 'DEMO_INSTALL_GUIDE.txt');

    fs.writeFileSync(
      demoReadmePath,
      'TECHX PROJECTHUB - DEMONSTRATION SAMPLE ASSET\n============================================\nNote: This is a clearly marked demonstration sample asset seeded for local development and workflow verification.\nUpload full production ZIP/PDF/PPT bundles via Admin > Projects > Media & Files.\n'
    );
    fs.writeFileSync(
      demoSqlPath,
      '-- TechX ProjectHub Demonstration SQL Schema\n-- Replace via Admin > Projects > Files with full project SQL dump.\nCREATE TABLE IF NOT EXISTS demo_records (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  title VARCHAR(120) NOT NULL,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n'
    );
    fs.writeFileSync(
      demoAbstractPath,
      'PROJECT ABSTRACT (DEMONSTRATION SAMPLE)\n\nThis demonstration file validates the TechX ProjectHub secure download entitlement pipeline.\n'
    );
    fs.writeFileSync(
      demoPptNotePath,
      'VIVA PPT OUTLINE (DEMONSTRATION SAMPLE)\n1. Title & Team\n2. Problem Statement\n3. Objectives\n4. System Architecture\n5. ER & DFD Diagrams\n6. Live Demo Screenshots\n7. Conclusion & Future Scope\n'
    );
    fs.writeFileSync(
      demoDocPath,
      'COMPLETE PROJECT DOCUMENTATION (DEMONSTRATION SAMPLE)\nChapter 1: Introduction\nChapter 2: System Analysis\nChapter 3: System Design\nChapter 4: Implementation\nChapter 5: Testing\n'
    );
    fs.writeFileSync(
      demoInstallPath,
      'INSTALLATION GUIDE (DEMONSTRATION SAMPLE)\nStep 1: Extract the project archive.\nStep 2: Configure database credentials in .env / config.\nStep 3: Import SQL file.\nStep 4: Run start script.\n'
    );

    for (const p of sampleProjects) {
      const dbProj = projBySlug[p.slug];
      for (const [layer, names] of Object.entries(p.tech)) {
        for (const name of names) {
          techRows.push({ project_id: dbProj.id, layer, name, created_at: now, updated_at: now });
        }
      }

      imgRows.push(
        { project_id: dbProj.id, image_url: `/api/public/media/project-thumb/${p.slug}.svg`, caption: `${p.title} - Main Overview`, image_type: 'SCREENSHOT', display_order: 1, created_at: now, updated_at: now },
        { project_id: dbProj.id, image_url: `/api/public/media/diagram/${p.slug}-arch.svg`, caption: `${p.title} - System Architecture`, image_type: 'ARCHITECTURE', display_order: 2, created_at: now, updated_at: now },
        { project_id: dbProj.id, image_url: `/api/public/media/diagram/${p.slug}-er.svg`, caption: `${p.title} - ER Diagram`, image_type: 'ER_DIAGRAM', display_order: 3, created_at: now, updated_at: now }
      );

      videoRows.push({
        project_id: dbProj.id,
        title: `${p.title} — Walkthrough & Module Demo`,
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnail_url: `/api/public/media/project-thumb/${p.slug}.svg`,
        duration_seconds: 185,
        is_primary: true,
        created_at: now,
        updated_at: now,
      });

      fileRows.push(
        {
          project_id: dbProj.id,
          file_category: 'SOURCE_CODE',
          file_name: `${p.slug}-demo-source-readme.txt`,
          storage_key: 'projects/demo/DEMO_PROJECT_README.txt',
          storage_driver: 'local',
          mime_type: 'text/plain',
          file_size_bytes: fs.statSync(demoReadmePath).size,
          version: '1.0.0-demo',
          min_package_tier: 'BASIC',
          is_demo_asset: true,
          max_downloads: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          file_category: 'DATABASE_SQL',
          file_name: `${p.slug}-demo-schema.sql`,
          storage_key: 'projects/demo/DEMO_SCHEMA.sql',
          storage_driver: 'local',
          mime_type: 'application/sql',
          file_size_bytes: fs.statSync(demoSqlPath).size,
          version: '1.0.0-demo',
          min_package_tier: 'BASIC',
          is_demo_asset: true,
          max_downloads: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          file_category: 'PPT',
          file_name: `${p.slug}-demo-ppt-outline.txt`,
          storage_key: 'projects/demo/DEMO_PPT_OUTLINE.txt',
          storage_driver: 'local',
          mime_type: 'text/plain',
          file_size_bytes: fs.statSync(demoPptNotePath).size,
          version: '1.0.0-demo',
          min_package_tier: 'BASIC',
          is_demo_asset: true,
          max_downloads: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          file_category: 'DOCUMENTATION_PDF',
          file_name: `${p.slug}-demo-documentation.txt`,
          storage_key: 'projects/demo/DEMO_DOCUMENTATION.txt',
          storage_driver: 'local',
          mime_type: 'text/plain',
          file_size_bytes: fs.statSync(demoDocPath).size,
          version: '1.0.0-demo',
          min_package_tier: 'BASIC',
          is_demo_asset: true,
          max_downloads: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          file_category: 'ABSTRACT_PDF',
          file_name: `${p.slug}-demo-abstract.txt`,
          storage_key: 'projects/demo/DEMO_ABSTRACT.txt',
          storage_driver: 'local',
          mime_type: 'text/plain',
          file_size_bytes: fs.statSync(demoAbstractPath).size,
          version: '1.0.0-demo',
          min_package_tier: 'BASIC',
          is_demo_asset: true,
          max_downloads: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          file_category: 'INSTALLATION_GUIDE',
          file_name: `${p.slug}-demo-install-guide.txt`,
          storage_key: 'projects/demo/DEMO_INSTALL_GUIDE.txt',
          storage_driver: 'local',
          mime_type: 'text/plain',
          file_size_bytes: fs.statSync(demoInstallPath).size,
          version: '1.0.0-demo',
          min_package_tier: 'BASIC',
          is_demo_asset: true,
          max_downloads: 10,
          is_active: true,
          created_at: now,
          updated_at: now,
        }
      );

      const [basicPrice, guidedPrice, premiumPrice] = p.prices;
      pkgRows.push(
        {
          project_id: dbProj.id,
          tier: 'BASIC',
          name: 'Basic Package',
          tagline: 'Self-setup complete project deliverables',
          price: basicPrice,
          discount_price: null,
          included_consultations: 0,
          support_days: 7,
          certificate_eligible: false,
          exclusions: JSON.stringify(['Live 1-on-1 code walkthrough not included', 'Custom feature modification not included']),
          is_popular: false,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          tier: 'GUIDED',
          name: 'Guided Package',
          tagline: 'Complete files + 1 live code & setup explanation session',
          price: guidedPrice,
          discount_price: null,
          included_consultations: 1,
          support_days: 30,
          certificate_eligible: true,
          exclusions: JSON.stringify(['Cloud production deployment not included', 'Major new module development excluded']),
          is_popular: true,
          is_active: true,
          created_at: now,
          updated_at: now,
        },
        {
          project_id: dbProj.id,
          tier: 'PREMIUM',
          name: 'Premium Package',
          tagline: 'Full walkthroughs, customization guidance & deployment help',
          price: premiumPrice,
          discount_price: null,
          included_consultations: 3,
          support_days: 60,
          certificate_eligible: true,
          exclusions: JSON.stringify(['Third-party paid server hosting charges billed separately']),
          is_popular: false,
          is_active: true,
          created_at: now,
          updated_at: now,
        }
      );
    }

    await queryInterface.bulkInsert('project_technologies', techRows);
    await queryInterface.bulkInsert('project_images', imgRows);
    await queryInterface.bulkInsert('project_videos', videoRows);
    await queryInterface.bulkInsert('project_files', fileRows);
    await queryInterface.bulkInsert('project_packages', pkgRows);

    const [packages] = await queryInterface.sequelize.query('SELECT id, tier FROM project_packages');
    const featureRows = [];
    for (const pkg of packages) {
      if (pkg.tier === 'BASIC') {
        ['Complete Source Code', 'Database SQL / Schema Files', 'Project Documentation PDF', 'Editable PPT Presentation', 'Step-by-step Installation Guide'].forEach((f, idx) => {
          featureRows.push({ package_id: pkg.id, feature_text: f, is_included: true, display_order: idx + 1, created_at: now, updated_at: now });
        });
        featureRows.push({ package_id: pkg.id, feature_text: 'Live Consultation Session', is_included: false, display_order: 6, created_at: now, updated_at: now });
      } else if (pkg.tier === 'GUIDED') {
        ['Everything in Basic Package', '1 Live Project Explanation Session (45 min)', 'Source Code Walkthrough & Logic Review', 'Local Environment Setup Guidance', '30 Days Ticket Technical Assistance', 'Eligible Service Completion Certificate'].forEach((f, idx) => {
          featureRows.push({ package_id: pkg.id, feature_text: f, is_included: true, display_order: idx + 1, created_at: now, updated_at: now });
        });
      } else {
        ['Everything in Guided Package', '3 Live Consultation & Viva Prep Sessions', 'Detailed System Architecture Explanation', 'Customization Guidance for College Specs', 'Deployment Assistance (Local / Cloud)', '60 Days Priority Technical Support', 'Eligible Service Completion Certificate'].forEach((f, idx) => {
          featureRows.push({ package_id: pkg.id, feature_text: f, is_included: true, display_order: idx + 1, created_at: now, updated_at: now });
        });
      }
    }
    await queryInterface.bulkInsert('package_features', featureRows);

    // Consultation slots for the next 7 days
    const slotRows = [];
    const techLeadId = userMap['tech.lead@techxprojecthub.in'];
    for (let dayOffset = 1; dayOffset <= 7; dayOffset++) {
      const d = new Date(now.getTime() + dayOffset * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      for (const [start, end] of [
        ['10:30:00', '11:15:00'],
        ['14:00:00', '14:45:00'],
        ['17:00:00', '17:45:00'],
      ]) {
        slotRows.push({
          slot_date: dateStr,
          start_time: start,
          end_time: end,
          duration_minutes: 45,
          assigned_admin_id: techLeadId,
          consultation_fee: 499.00,
          max_bookings: 1,
          booked_count: 0,
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      }
    }
    await queryInterface.bulkInsert('consultation_slots', slotRows);

    // Seed 1 complete paid order, invoice, consultation, support ticket & certificate for demo student Aarav Patel
    const demoStudentId = userMap['aarav.patel@student.edu.in'];
    const sampleProj = projBySlug['crm-system-react-node'];
    const [samplePkgs] = await queryInterface.sequelize.query(
      `SELECT id, tier, name, price, included_consultations, support_days FROM project_packages WHERE project_id = ${sampleProj.id} AND tier = 'GUIDED' LIMIT 1`
    );
    const guidedPkg = samplePkgs[0];
    const subtotal = Number(guidedPkg.price);
    const gst = Number((subtotal * 0.18).toFixed(2));
    const total = Number((subtotal + gst).toFixed(2));

    await queryInterface.bulkInsert('orders', [
      {
        order_number: 'TXPH-ORD-20260001',
        user_id: demoStudentId,
        order_type: 'PROJECT_PURCHASE',
        subtotal_amount: subtotal,
        discount_amount: 0.00,
        taxable_amount: subtotal,
        gst_rate: 18.00,
        cgst_amount: Number((gst / 2).toFixed(2)),
        sgst_amount: Number((gst / 2).toFixed(2)),
        igst_amount: 0.00,
        tax_amount: gst,
        total_amount: total,
        currency: 'INR',
        status: 'PAID',
        razorpay_order_id: 'order_demo_seed_0001',
        billing_name: 'Aarav Patel',
        billing_email: 'aarav.patel@student.edu.in',
        billing_mobile: '+919879012345',
        billing_state: 'Gujarat',
        billing_address: 'Navrangpura, Ahmedabad, Gujarat 380015',
        paid_at: now,
        created_at: now,
        updated_at: now,
      },
    ]);
    const [insertedOrders] = await queryInterface.sequelize.query("SELECT id FROM orders WHERE order_number = 'TXPH-ORD-20260001'");
    const orderId = insertedOrders[0].id;

    const supportExp = new Date(now.getTime() + guidedPkg.support_days * 86400000);
    await queryInterface.bulkInsert('order_items', [
      {
        order_id: orderId,
        project_id: sampleProj.id,
        package_id: guidedPkg.id,
        package_tier: 'GUIDED',
        project_title_snapshot: sampleProj.title,
        package_name_snapshot: guidedPkg.name,
        unit_price: subtotal,
        discount_amount: 0.00,
        final_price: subtotal,
        consultations_entitled: guidedPkg.included_consultations,
        consultations_used: 1,
        support_expires_at: supportExp,
        access_granted: true,
        created_at: now,
        updated_at: now,
      },
    ]);
    const [insertedOrderItems] = await queryInterface.sequelize.query(`SELECT id FROM order_items WHERE order_id = ${orderId}`);
    const orderItemId = insertedOrderItems[0].id;

    await queryInterface.bulkInsert('payments', [
      {
        order_id: orderId,
        user_id: demoStudentId,
        gateway: 'razorpay',
        razorpay_order_id: 'order_demo_seed_0001',
        razorpay_payment_id: 'pay_demo_seed_0001',
        amount: total,
        currency: 'INR',
        payment_method: 'upi',
        status: 'CAPTURED',
        verified_via: 'SIGNATURE',
        paid_at: now,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('invoices', [
      {
        invoice_number: 'TXPH-INV-2026-0001',
        order_id: orderId,
        user_id: demoStudentId,
        company_name: 'TechXSolutions Academy',
        company_gstin: '24AABCT1234F1Z5',
        company_address: '402, TechX Tower, SG Highway, Ahmedabad, Gujarat 380054, India',
        student_name: 'Aarav Patel',
        student_email: 'aarav.patel@student.edu.in',
        student_address: 'Navrangpura, Ahmedabad, Gujarat 380015',
        taxable_amount: subtotal,
        cgst_amount: Number((gst / 2).toFixed(2)),
        sgst_amount: Number((gst / 2).toFixed(2)),
        igst_amount: 0.00,
        total_amount: total,
        issued_at: now,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('consultations', [
      {
        booking_code: 'TXPH-CON-20260001',
        user_id: demoStudentId,
        visitor_name: 'Aarav Patel',
        visitor_email: 'aarav.patel@student.edu.in',
        visitor_mobile: '+919879012345',
        college_name: 'L.D. College of Engineering, Ahmedabad',
        course: 'B.E. Computer Engineering',
        project_id: sampleProj.id,
        language_id: langMap['mern-stack'],
        order_item_id: orderItemId,
        order_id: orderId,
        consultation_type: 'PROJECT_EXPLANATION',
        billing_mode: 'PACKAGE_INCLUDED',
        charge_amount: 0.00,
        payment_status: 'NOT_REQUIRED',
        preferred_date: now.toISOString().slice(0, 10),
        preferred_time: '14:00 - 14:45 IST',
        duration_minutes: 45,
        message: 'Completed walkthrough of Kanban pipeline APIs and MySQL schema.',
        status: 'COMPLETED',
        meeting_url: 'https://meet.google.com/demo-txph-session',
        completed_at: now,
        created_at: now,
        updated_at: now,
      },
    ]);
    const [insertedCons] = await queryInterface.sequelize.query("SELECT id FROM consultations WHERE booking_code = 'TXPH-CON-20260001'");

    await queryInterface.bulkInsert('certificates', [
      {
        certificate_code: 'TXPH-CERT-2026-0001',
        user_id: demoStudentId,
        project_id: sampleProj.id,
        order_id: orderId,
        consultation_id: insertedCons[0].id,
        certificate_type: 'PROJECT_EXPLANATION_CONSULTATION',
        student_name_snapshot: 'Aarav Patel',
        project_name_snapshot: sampleProj.title,
        service_completed_label: 'Project Explanation & Source Code Walkthrough Consultation',
        company_name: 'TechXSolutions Academy',
        authorized_signatory: 'Karan Mehta, Director - TechXSolutions Academy',
        status: 'ISSUED',
        issue_date: now.toISOString().slice(0, 10),
        approved_by: userMap['admin@techxprojecthub.in'],
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('support_tickets', [
      {
        ticket_number: 'TXPH-TKT-20260001',
        user_id: demoStudentId,
        project_id: sampleProj.id,
        category: 'INSTALLATION',
        subject: 'Need help configuring MySQL timezone in backend .env',
        description: 'Hi team, I downloaded the CRM project demo files and wanted to confirm the recommended MySQL version for local setup.',
        priority: 'MEDIUM',
        status: 'RESOLVED',
        assigned_admin_id: userMap['support@techxprojecthub.in'],
        resolved_at: now,
        created_at: now,
        updated_at: now,
      },
    ]);
    const [insertedTickets] = await queryInterface.sequelize.query("SELECT id FROM support_tickets WHERE ticket_number = 'TXPH-TKT-20260001'");
    await queryInterface.bulkInsert('support_messages', [
      {
        ticket_id: insertedTickets[0].id,
        sender_id: demoStudentId,
        sender_role: 'STUDENT',
        message: 'Hi team, should I use MySQL 8.0 or MariaDB 10.6 for local setup?',
        is_internal_note: false,
        created_at: now,
        updated_at: now,
      },
      {
        ticket_id: insertedTickets[0].id,
        sender_id: userMap['support@techxprojecthub.in'],
        sender_role: 'ADMIN',
        message: 'Hello Aarav! Both MySQL 8.0+ and MariaDB 10.6+ work cleanly with utf8mb4 and UTC timezone (+00:00). Let us know if you need any further help.',
        is_internal_note: false,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('notifications', [
      {
        user_id: demoStudentId,
        title: 'Order TXPH-ORD-20260001 Confirmed',
        message: 'Your Guided Package purchase for Enterprise CRM System is confirmed. Downloads are unlocked.',
        category: 'PURCHASE',
        action_url: '/student/downloads',
        is_read: false,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: demoStudentId,
        title: 'Service Certificate Issued',
        message: 'Your Project Explanation Consultation Certificate (TXPH-CERT-2026-0001) has been issued.',
        category: 'CERTIFICATE',
        action_url: '/student/certificates',
        is_read: false,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('notifications', null, {});
    await queryInterface.bulkDelete('support_messages', null, {});
    await queryInterface.bulkDelete('support_tickets', null, {});
    await queryInterface.bulkDelete('certificates', null, {});
    await queryInterface.bulkDelete('consultations', null, {});
    await queryInterface.bulkDelete('invoices', null, {});
    await queryInterface.bulkDelete('payments', null, {});
    await queryInterface.bulkDelete('order_items', null, {});
    await queryInterface.bulkDelete('orders', null, {});
    await queryInterface.bulkDelete('consultation_slots', null, {});
    await queryInterface.bulkDelete('package_features', null, {});
    await queryInterface.bulkDelete('project_packages', null, {});
    await queryInterface.bulkDelete('project_files', null, {});
    await queryInterface.bulkDelete('project_videos', null, {});
    await queryInterface.bulkDelete('project_images', null, {});
    await queryInterface.bulkDelete('project_technologies', null, {});
    await queryInterface.bulkDelete('projects', null, {});
  },
};
