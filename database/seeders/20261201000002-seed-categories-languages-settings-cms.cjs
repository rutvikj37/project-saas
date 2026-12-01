'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const categories = [
      { name: 'Final Year Projects', slug: 'final-year-projects', description: 'Comprehensive end-to-end software projects built for B.Tech, BE, MCA, and M.Sc IT final-year submissions.', icon: 'GraduationCap', display_order: 1 },
      { name: 'Major Projects', slug: 'major-projects', description: 'Multi-module academic software projects with complete database design, ER diagrams, and PPT decks.', icon: 'Layers', display_order: 2 },
      { name: 'Mini Projects', slug: 'mini-projects', description: 'Focused semester mini projects ideal for 3rd to 6th semester BCA, Diploma, and Engineering students.', icon: 'Box', display_order: 3 },
      { name: 'Web Applications', slug: 'web-applications', description: 'Modern full-stack web portals using React, Node.js, PHP, and Java.', icon: 'Globe', display_order: 4 },
      { name: 'AI & Machine Learning', slug: 'ai-machine-learning', description: 'Applied machine learning, computer vision, and NLP projects using Python and Scikit-learn/OpenCV.', icon: 'Cpu', display_order: 5 },
      { name: 'Mobile Applications', slug: 'mobile-applications', description: 'Cross-platform Flutter and native Android mobile applications.', icon: 'Smartphone', display_order: 6 },
      { name: 'Systems & Desktop', slug: 'systems-desktop', description: 'Core C, C++, and .NET management software for foundational programming submissions.', icon: 'Terminal', display_order: 7 },
    ].map((c) => ({ ...c, is_active: true, created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('categories', categories);

    const languages = [
      { name: 'C', slug: 'c', description: 'Structured file-handling and console management systems in C.', related_technologies: JSON.stringify(['GCC', 'File Handling', 'Pointers', 'Data Structures']), icon: 'Terminal', color_hex: '#14213D', display_order: 1 },
      { name: 'C++', slug: 'cpp', description: 'Object-oriented systems using C++ classes, STL, and binary file storage.', related_technologies: JSON.stringify(['OOP', 'STL', 'File Streams', 'GCC']), icon: 'Code2', color_hex: '#1D4ED8', display_order: 2 },
      { name: 'Java', slug: 'java', description: 'Enterprise-grade Spring Boot, JSP/Servlet, and Swing applications backed by MySQL.', related_technologies: JSON.stringify(['Spring Boot', 'JSP/Servlets', 'JDBC', 'MySQL', 'Hibernate']), icon: 'Coffee', color_hex: '#EA580C', display_order: 3 },
      { name: 'Python', slug: 'python', description: 'Django, Flask, OpenCV, and Streamlit software projects.', related_technologies: JSON.stringify(['Django', 'Flask', 'OpenCV', 'Pandas', 'SQLite/MySQL']), icon: 'Code', color_hex: '#2563EB', display_order: 4 },
      { name: 'PHP', slug: 'php', description: 'Classic LAMP/XAMPP dynamic web applications with MySQL and Bootstrap.', related_technologies: JSON.stringify(['PHP 8', 'MySQL', 'PDO', 'Bootstrap', 'Apache']), icon: 'Server', color_hex: '#4F46E5', display_order: 5 },
      { name: 'JavaScript', slug: 'javascript', description: 'Interactive browser and full-stack JavaScript applications.', related_technologies: JSON.stringify(['ES6+', 'DOM API', 'REST APIs', 'Tailwind CSS']), icon: 'Braces', color_hex: '#CA8A04', display_order: 6 },
      { name: 'React.js', slug: 'react-js', description: 'Modern SPA frontend dashboards and marketplaces with React & Vite.', related_technologies: JSON.stringify(['React 18', 'Vite', 'Tailwind CSS', 'React Router']), icon: 'Atom', color_hex: '#0284C7', display_order: 7 },
      { name: 'Node.js', slug: 'node-js', description: 'Scalable Express.js REST backends with JWT authentication and MySQL/MongoDB.', related_technologies: JSON.stringify(['Express.js', 'Sequelize', 'JWT', 'MySQL']), icon: 'Cpu', color_hex: '#16A34A', display_order: 8 },
      { name: 'MERN Stack', slug: 'mern-stack', description: 'Complete full-stack React, Node.js, Express, and MongoDB/MySQL platforms.', related_technologies: JSON.stringify(['React', 'Node.js', 'Express', 'MongoDB', 'Redux/Query']), icon: 'Layers', color_hex: '#7C3AED', display_order: 9 },
      { name: 'Flutter', slug: 'flutter', description: 'Cross-platform Android and iOS mobile apps built with Dart & Flutter.', related_technologies: JSON.stringify(['Dart', 'Flutter SDK', 'Firebase', 'REST API']), icon: 'Smartphone', color_hex: '#0EA5E9', display_order: 10 },
      { name: 'Android', slug: 'android', description: 'Native Kotlin & Java Android Studio projects.', related_technologies: JSON.stringify(['Kotlin', 'Android SDK', 'Room DB', 'Material 3']), icon: 'Smartphone', color_hex: '#15803D', display_order: 11 },
      { name: '.NET', slug: 'dotnet', description: 'ASP.NET Core MVC and C# enterprise software solutions.', related_technologies: JSON.stringify(['C#', 'ASP.NET Core', 'Entity Framework', 'SQL Server']), icon: 'Building2', color_hex: '#6D28D9', display_order: 12 },
      { name: 'AI/ML', slug: 'ai-ml', description: 'Predictive modeling, NLP, and computer vision academic projects.', related_technologies: JSON.stringify(['Scikit-learn', 'TensorFlow', 'NLP', 'OpenCV', 'Flask']), icon: 'Brain', color_hex: '#7C3AED', display_order: 13 },
      { name: 'Data Science', slug: 'data-science', description: 'Data pipelines, EDA notebooks, and predictive analytics dashboards.', related_technologies: JSON.stringify(['Pandas', 'NumPy', 'Matplotlib', 'Jupyter', 'Scikit-learn']), icon: 'BarChart3', color_hex: '#2563EB', display_order: 14 },
      { name: 'IoT', slug: 'iot', description: 'Smart sensor monitoring and microcontroller cloud dashboards.', related_technologies: JSON.stringify(['ESP32', 'Arduino', 'MQTT', 'Node-RED']), icon: 'Wifi', color_hex: '#0D9488', display_order: 15 },
      { name: 'Cybersecurity', slug: 'cybersecurity', description: 'Network intrusion, password auditing, and secure encryption tools.', related_technologies: JSON.stringify(['Python', 'Scapy', 'Cryptography', 'Flask']), icon: 'ShieldCheck', color_hex: '#DC2626', display_order: 16 },
      { name: 'Power BI', slug: 'power-bi', description: 'Business intelligence interactive reporting and DAX analytics.', related_technologies: JSON.stringify(['Power BI Desktop', 'DAX', 'Power Query', 'SQL']), icon: 'PieChart', color_hex: '#D97706', display_order: 17 },
    ].map((l) => ({ ...l, is_active: true, created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('programming_languages', languages);

    const settings = [
      { setting_key: 'company_name', setting_group: 'COMPANY', setting_value: 'TechXSolutions Academy', value_type: 'STRING', is_public: true, description: 'Parent company name' },
      { setting_key: 'product_name', setting_group: 'COMPANY', setting_value: 'TechX ProjectHub', value_type: 'STRING', is_public: true, description: 'Marketplace brand name' },
      { setting_key: 'company_tagline', setting_group: 'COMPANY', setting_value: 'Discover Projects. Buy Projects. Get Expert Guidance.', value_type: 'STRING', is_public: true, description: 'Brand tagline' },
      { setting_key: 'company_email', setting_group: 'CONTACT', setting_value: 'support@techxprojecthub.in', value_type: 'STRING', is_public: true, description: 'Support email' },
      { setting_key: 'company_phone', setting_group: 'CONTACT', setting_value: '+91 98250 12345', value_type: 'STRING', is_public: true, description: 'Business phone' },
      { setting_key: 'company_whatsapp', setting_group: 'CONTACT', setting_value: '+91 98250 12345', value_type: 'STRING', is_public: true, description: 'WhatsApp contact' },
      { setting_key: 'company_address', setting_group: 'COMPANY', setting_value: '402, TechX Tower, SG Highway, Ahmedabad, Gujarat 380054, India', value_type: 'STRING', is_public: true, description: 'Registered office address' },
      { setting_key: 'company_state', setting_group: 'GST', setting_value: 'Gujarat', value_type: 'STRING', is_public: false, description: 'Home state for CGST/SGST vs IGST' },
      { setting_key: 'company_gstin', setting_group: 'GST', setting_value: '24AABCT1234F1Z5', value_type: 'STRING', is_public: false, description: 'Company GSTIN (demo placeholder)' },
      { setting_key: 'gst_rate_percent', setting_group: 'GST', setting_value: '18', value_type: 'NUMBER', is_public: true, description: 'GST rate applied on digital project sales' },
      { setting_key: 'invoice_prefix', setting_group: 'GST', setting_value: 'TXPH-INV', value_type: 'STRING', is_public: false, description: 'Invoice prefix' },
      { setting_key: 'default_consultation_fee', setting_group: 'CONSULTATIONS', setting_value: '499', value_type: 'NUMBER', is_public: true, description: 'Default standalone consultation fee in INR' },
      { setting_key: 'default_consultation_duration', setting_group: 'CONSULTATIONS', setting_value: '45', value_type: 'NUMBER', is_public: true, description: 'Default session duration in minutes' },
      { setting_key: 'max_reschedules_allowed', setting_group: 'CONSULTATIONS', setting_value: '2', value_type: 'NUMBER', is_public: true, description: 'Max reschedules allowed per booking' },
      { setting_key: 'default_file_download_limit', setting_group: 'DOWNLOADS', setting_value: '10', value_type: 'NUMBER', is_public: false, description: 'Default max downloads per file per purchase (0 = unlimited)' },
      { setting_key: 'signed_url_ttl_seconds', setting_group: 'DOWNLOADS', setting_value: '300', value_type: 'NUMBER', is_public: false, description: 'Short-lived signed download URL lifetime' },
    ].map((s) => ({ ...s, created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('settings', settings);

    const faqs = [
      { category: 'Project Purchase', question: 'What is included when I buy a project on TechX ProjectHub?', answer: 'Every project includes complete source code, database SQL/schema files, project documentation PDF, PPT presentation, abstract, and a step-by-step installation guide. Guided and Premium packages additionally include live explanation consultations and extended technical assistance.' },
      { category: 'Source Code & Downloads', question: 'How quickly can I download my project after payment?', answer: 'Immediately after server-side Razorpay payment verification succeeds, your project files are unlocked in your Student Dashboard under My Downloads with secure, time-limited download links.' },
      { category: 'Documentation & PPT', question: 'Are the project report and PPT ready for college submission?', answer: 'Yes. Each project includes structured documentation covering abstract, problem statement, ER/DFD diagrams, system architecture, screenshots, and a viva-ready PowerPoint deck that you can customize with your college name and roll number.' },
      { category: 'Consultation', question: 'Is the live consultation mandatory or optional?', answer: 'Consultations are completely optional. Basic packages let you set up and study the project independently using our README and setup guide. If you want a walkthrough of the code, database, or viva prep, you can choose Guided/Premium or book an optional standalone consultation.' },
      { category: 'Payments & GST', question: 'Which payment methods are accepted and will I get a GST invoice?', answer: 'We accept UPI, Debit/Credit Cards, NetBanking, and Wallets via Razorpay in INR. Every confirmed order automatically generates a downloadable GST invoice in your Orders & Payments section.' },
      { category: 'Refunds', question: 'What is the refund policy on digital project downloads?', answer: 'Because project source code and documentation are instant digital deliverables, refunds are evaluated on a case-by-case basis before files are downloaded or if a verified technical defect cannot be resolved by our team. You can submit a refund request directly from Order Details.' },
      { category: 'Certificates', question: 'Who issues the certificates and are they university accredited?', answer: 'Certificates are issued by TechXSolutions Academy only when an eligible technical consultation or project assistance service has genuinely been completed. They are company-issued service completion certificates and are NOT university degrees or government-accredited academic qualifications.' },
    ];

    const pages = [
      {
        slug: 'about-us',
        title: 'About TechX ProjectHub',
        page_type: 'CMS',
        content: `<h2>Empowering College Engineering & IT Students Across Gujarat & India</h2>
<p><strong>TechX ProjectHub</strong> is an academic software marketplace operated by <strong>TechXSolutions Academy</strong>, headquartered in Ahmedabad, Gujarat. We bridge the gap between theoretical coursework and industry-grade software implementation for BCA, MCA, B.Tech, BE Computer Engineering, Diploma, and B.Sc IT students.</p>
<h3>Our Mission</h3>
<p>To make well-architected, thoroughly documented, and runnable software projects accessible to every student—backed by optional expert technical explanations so students understand every module before their college viva.</p>
<h3>What We Deliver</h3>
<ul>
  <li>Clean, modular source code tested on local development environments.</li>
  <li>Database scripts, ER diagrams, architecture flowcharts, and formatted reports.</li>
  <li>Optional 1-on-1 technical walkthroughs with internal TechXSolutions Academy engineers.</li>
</ul>`,
        seo_title: 'About Us | TechX ProjectHub by TechXSolutions Academy',
        seo_description: 'Learn about TechX ProjectHub, our mission for college students in Gujarat and India, and TechXSolutions Academy.',
      },
      {
        slug: 'faqs',
        title: 'Frequently Asked Questions',
        page_type: 'FAQ',
        content: 'Answers to common questions about project purchases, downloads, consultations, payments, refunds, and company-issued certificates.',
        structured_data: JSON.stringify(faqs),
        seo_title: 'FAQ | TechX ProjectHub',
        seo_description: 'Answers about buying college software projects, downloads, Razorpay payments, and consultations.',
      },
      {
        slug: 'terms',
        title: 'Terms and Conditions',
        page_type: 'LEGAL',
        content: `<h3>1. Marketplace Scope</h3><p>TechX ProjectHub sells ready-made software project source code, academic documentation, presentation decks, and optional technical consultation services. It is not an accredited university or LMS.</p>
<h3>2. Account & Eligibility</h3><p>Users must provide accurate academic and contact details during registration and checkout. Account sharing is prohibited.</p>
<h3>3. Payments & Taxes</h3><p>All prices are listed in Indian Rupees (INR) and processed through Razorpay. Applicable GST is calculated at checkout.</p>`,
      },
      {
        slug: 'privacy',
        title: 'Privacy Policy',
        page_type: 'LEGAL',
        content: `<h3>1. Information We Collect</h3><p>We collect your name, email, mobile number, college, course, and billing information to fulfill orders, generate GST invoices, schedule consultations, and verify certificates.</p>
<h3>2. Payment Security</h3><p>TechX ProjectHub never stores card numbers, CVVs, or UPI PINs. All transactions are processed directly via Razorpay's PCI-DSS compliant checkout.</p>`,
      },
      {
        slug: 'refund-policy',
        title: 'Refund and Cancellation Policy',
        page_type: 'LEGAL',
        content: `<h3>1. Digital Software Projects</h3><p>Once project files have been downloaded, orders are generally non-refundable. If files have not been downloaded within 48 hours or if a reproducible technical defect is unresolved by our engineering support within 5 business days, a refund request may be approved.</p>
<h3>2. Consultation Bookings</h3><p>Paid consultations may be rescheduled up to 2 times (at least 6 hours prior to the slot) or cancelled before assignment per policy.</p>`,
      },
      {
        slug: 'license-policy',
        title: 'Project Usage and License Policy',
        page_type: 'LEGAL',
        content: `<h3>Academic & Personal Learning License</h3><p>Purchasing a project grants a single-student, non-exclusive, non-transferable license for academic submission, personal portfolio demonstration, and learning.</p>
<h3>Prohibited Redistribution</h3><p>Reselling, uploading source bundles to public repositories, or distributing purchased files to third-party marketplaces is strictly prohibited.</p>`,
      },
      {
        slug: 'certificate-policy',
        title: 'Certificate Policy',
        page_type: 'LEGAL',
        content: `<h3>Company-Issued Service Certificates</h3><p>Certificates issued by TechXSolutions Academy acknowledge the genuine completion of a technical project explanation consultation or guided project assistance service. These certificates are issued strictly by TechXSolutions Academy and are not university degrees, diplomas, or government-accredited academic credentials.</p>`,
      },
    ].map((p) => ({ ...p, is_published: true, created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('website_pages', pages);

    await queryInterface.bulkInsert('website_banners', [
      {
        title: 'Find Your Perfect College Project',
        subtitle: 'Explore ready-made software projects with source code, documentation, PPT presentations and optional expert technical guidance.',
        cta_label: 'Explore Projects',
        cta_url: '/projects',
        placement: 'HOMEPAGE_HERO',
        display_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('testimonials', [
      {
        student_name: 'Hetvi Joshi',
        college_name: 'Nirma University, Ahmedabad',
        course: 'B.Tech CSE',
        city: 'Ahmedabad',
        project_title: 'AI Resume Analyzer (Python)',
        rating: 5,
        content: 'The code structure and documentation saved weeks of formatting work. I booked the Guided package and the 45-minute code walkthrough made my external viva effortless.',
        is_featured: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        student_name: 'Devansh Parmar',
        college_name: 'SVNIT, Surat',
        course: 'MCA',
        city: 'Surat',
        project_title: 'CRM System (React + Node.js)',
        rating: 5,
        content: 'Clean REST APIs, clear MySQL schema, and instant download after Razorpay payment. The ER diagram and PPT matched our university guidelines.',
        is_featured: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        student_name: 'Mansi Solanki',
        college_name: 'Marwadi University, Rajkot',
        course: 'BCA',
        city: 'Rajkot',
        project_title: 'Hospital Management System (PHP)',
        rating: 5,
        content: 'Easy XAMPP installation guide and very responsive support team when I needed help importing the SQL dump on my laptop.',
        is_featured: true,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('coupons', [
      {
        code: 'GUJARAT10',
        description: '10% Student Welcome Discount across all projects (up to ₹500)',
        discount_type: 'PERCENTAGE',
        discount_value: 10.00,
        max_discount_amount: 500.00,
        min_order_amount: 500.00,
        usage_limit: 500,
        per_user_limit: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        code: 'WELCOME200',
        description: 'Flat ₹200 off on Guided & Premium packages above ₹1,500',
        discount_type: 'FIXED',
        discount_value: 200.00,
        max_discount_amount: 200.00,
        min_order_amount: 1500.00,
        usage_limit: 250,
        per_user_limit: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('notification_templates', [
      {
        template_key: 'REGISTRATION_CONFIRMATION',
        channel: 'EMAIL',
        subject: 'Welcome to TechX ProjectHub — Verify Your Email',
        body_template: 'Hello {{fullName}}, welcome to TechX ProjectHub! Verify your account here: {{verifyUrl}}',
        variables_hint: JSON.stringify(['fullName', 'verifyUrl']),
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        template_key: 'ORDER_CONFIRMATION',
        channel: 'EMAIL',
        subject: 'Order Confirmed: {{orderNumber}} — TechX ProjectHub',
        body_template: 'Hi {{fullName}}, your payment of INR {{totalAmount}} for order {{orderNumber}} is verified. Access your downloads in your Student Dashboard.',
        variables_hint: JSON.stringify(['fullName', 'orderNumber', 'totalAmount']),
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        template_key: 'CONSULTATION_CONFIRMATION',
        channel: 'EMAIL',
        subject: 'Consultation Confirmed: {{bookingCode}}',
        body_template: 'Hi {{fullName}}, your consultation {{bookingCode}} is confirmed for {{preferredDate}} at {{preferredTime}}. Meeting URL: {{meetingUrl}}',
        variables_hint: JSON.stringify(['fullName', 'bookingCode', 'preferredDate', 'preferredTime', 'meetingUrl']),
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        template_key: 'CERTIFICATE_ISSUED',
        channel: 'EMAIL',
        subject: 'Service Certificate Issued: {{certificateCode}}',
        body_template: 'Hi {{fullName}}, your company-issued service certificate {{certificateCode}} for {{projectTitle}} is ready in your dashboard.',
        variables_hint: JSON.stringify(['fullName', 'certificateCode', 'projectTitle']),
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('notification_templates', null, {});
    await queryInterface.bulkDelete('coupons', null, {});
    await queryInterface.bulkDelete('testimonials', null, {});
    await queryInterface.bulkDelete('website_banners', null, {});
    await queryInterface.bulkDelete('website_pages', null, {});
    await queryInterface.bulkDelete('settings', null, {});
    await queryInterface.bulkDelete('programming_languages', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  },
};
