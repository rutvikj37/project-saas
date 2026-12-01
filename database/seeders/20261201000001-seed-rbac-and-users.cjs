'use strict';

const path = require('path');
const bcrypt = require(path.resolve(__dirname, '../../backend/node_modules/bcryptjs'));
const { v4: uuidv4 } = require(path.resolve(__dirname, '../../backend/node_modules/uuid'));

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const rolesData = [
      { name: 'STUDENT', display_name: 'Student', description: 'Registered student buyer', is_system: true, created_at: now, updated_at: now },
      { name: 'SUPER_ADMIN', display_name: 'Super Admin', description: 'Full platform ownership and security control', is_system: true, created_at: now, updated_at: now },
      { name: 'ADMIN', display_name: 'Administrator', description: 'General platform administration', is_system: true, created_at: now, updated_at: now },
      { name: 'SALES_EXECUTIVE', display_name: 'Sales Executive', description: 'Manages orders, coupons, and student inquiries', is_system: true, created_at: now, updated_at: now },
      { name: 'SUPPORT_EXECUTIVE', display_name: 'Support Executive', description: 'Handles student support tickets', is_system: true, created_at: now, updated_at: now },
      { name: 'TECHNICAL_EMPLOYEE', display_name: 'Technical Employee', description: 'Conducts project consultations and technical walkthroughs', is_system: true, created_at: now, updated_at: now },
      { name: 'FINANCE_EXECUTIVE', display_name: 'Finance Executive', description: 'Manages payments, refunds, GST invoices, and financial reports', is_system: true, created_at: now, updated_at: now },
      { name: 'CONTENT_MANAGER', display_name: 'Content Manager', description: 'Manages projects catalog, categories, CMS pages, and FAQs', is_system: true, created_at: now, updated_at: now },
    ];
    await queryInterface.bulkInsert('roles', rolesData);

    const permissionsData = [
      { code: 'dashboard.view', module: 'dashboard', description: 'View admin dashboard KPIs and charts' },
      { code: 'projects.view', module: 'projects', description: 'View all projects including drafts' },
      { code: 'projects.manage', module: 'projects', description: 'Create, edit, publish, archive, delete projects and packages' },
      { code: 'students.view', module: 'students', description: 'View student accounts and histories' },
      { code: 'students.manage', module: 'students', description: 'Suspend, reactivate, export student records' },
      { code: 'orders.view', module: 'orders', description: 'View orders and order items' },
      { code: 'orders.manage', module: 'orders', description: 'Update order states and manage invoices' },
      { code: 'payments.view', module: 'payments', description: 'View payment transactions and webhook logs' },
      { code: 'payments.reconcile', module: 'payments', description: 'Reconcile payments with Razorpay' },
      { code: 'refunds.manage', module: 'refunds', description: 'Review, approve, reject, process refund requests' },
      { code: 'consultations.view', module: 'consultations', description: 'View consultation bookings and slots' },
      { code: 'consultations.manage', module: 'consultations', description: 'Manage slots, assign employees, add meeting links, complete sessions' },
      { code: 'support.view', module: 'support', description: 'View support tickets' },
      { code: 'support.manage', module: 'support', description: 'Reply, assign, resolve support tickets' },
      { code: 'certificates.view', module: 'certificates', description: 'View issued and pending certificates' },
      { code: 'certificates.manage', module: 'certificates', description: 'Approve, generate, revoke, reissue certificates' },
      { code: 'cms.manage', module: 'cms', description: 'Manage banners, pages, FAQs, testimonials, coupons' },
      { code: 'reports.view', module: 'reports', description: 'View GST and revenue reports' },
      { code: 'settings.manage', module: 'settings', description: 'Configure platform, GST, payment, notification settings' },
      { code: 'team.manage', module: 'team', description: 'Manage internal admin employees and role permissions' },
    ].map((p) => ({ ...p, created_at: now, updated_at: now }));
    await queryInterface.bulkInsert('permissions', permissionsData);

    const [roles] = await queryInterface.sequelize.query('SELECT id, name FROM roles');
    const [permissions] = await queryInterface.sequelize.query('SELECT id, code FROM permissions');
    const roleMap = Object.fromEntries(roles.map((r) => [r.name, r.id]));
    const permMap = Object.fromEntries(permissions.map((p) => [p.code, p.id]));

    const allPermCodes = permissions.map((p) => p.code);
    const rolePermMatrix = {
      SUPER_ADMIN: allPermCodes,
      ADMIN: allPermCodes.filter((c) => c !== 'team.manage'),
      SALES_EXECUTIVE: ['dashboard.view', 'projects.view', 'students.view', 'orders.view', 'consultations.view', 'cms.manage'],
      SUPPORT_EXECUTIVE: ['dashboard.view', 'students.view', 'orders.view', 'support.view', 'support.manage', 'consultations.view'],
      TECHNICAL_EMPLOYEE: ['dashboard.view', 'projects.view', 'consultations.view', 'consultations.manage', 'support.view', 'support.manage', 'certificates.view'],
      FINANCE_EXECUTIVE: ['dashboard.view', 'orders.view', 'orders.manage', 'payments.view', 'payments.reconcile', 'refunds.manage', 'reports.view'],
      CONTENT_MANAGER: ['dashboard.view', 'projects.view', 'projects.manage', 'cms.manage'],
    };

    const rolePermRows = [];
    for (const [roleName, codes] of Object.entries(rolePermMatrix)) {
      for (const code of codes) {
        rolePermRows.push({
          role_id: roleMap[roleName],
          permission_id: permMap[code],
          created_at: now,
          updated_at: now,
        });
      }
    }
    await queryInterface.bulkInsert('role_permissions', rolePermRows);

    const adminHash = await bcrypt.hash('Admin@123456', 10);
    const staffHash = await bcrypt.hash('Tech@123456', 10);
    const studentHash = await bcrypt.hash('Student@123456', 10);

    await queryInterface.bulkInsert('users', [
      {
        uuid: uuidv4(),
        full_name: 'Karan Mehta',
        email: 'admin@techxprojecthub.in',
        mobile: '+919825001001',
        password_hash: adminHash,
        role_type: 'ADMIN',
        status: 'ACTIVE',
        email_verified: true,
        created_at: now,
        updated_at: now,
      },
      {
        uuid: uuidv4(),
        full_name: 'Rohan Desai',
        email: 'tech.lead@techxprojecthub.in',
        mobile: '+919825001002',
        password_hash: staffHash,
        role_type: 'ADMIN',
        status: 'ACTIVE',
        email_verified: true,
        created_at: now,
        updated_at: now,
      },
      {
        uuid: uuidv4(),
        full_name: 'Neha Trivedi',
        email: 'support@techxprojecthub.in',
        mobile: '+919825001003',
        password_hash: staffHash,
        role_type: 'ADMIN',
        status: 'ACTIVE',
        email_verified: true,
        created_at: now,
        updated_at: now,
      },
      {
        uuid: uuidv4(),
        full_name: 'Aarav Patel',
        email: 'aarav.patel@student.edu.in',
        mobile: '+919879012345',
        password_hash: studentHash,
        role_type: 'STUDENT',
        status: 'ACTIVE',
        email_verified: true,
        created_at: now,
        updated_at: now,
      },
      {
        uuid: uuidv4(),
        full_name: 'Priya Shah',
        email: 'priya.shah@student.edu.in',
        mobile: '+919879054321',
        password_hash: studentHash,
        role_type: 'STUDENT',
        status: 'ACTIVE',
        email_verified: true,
        created_at: now,
        updated_at: now,
      },
    ]);

    const [users] = await queryInterface.sequelize.query('SELECT id, email FROM users');
    const userMap = Object.fromEntries(users.map((u) => [u.email, u.id]));

    await queryInterface.bulkInsert('admin_profiles', [
      {
        user_id: userMap['admin@techxprojecthub.in'],
        employee_code: 'TX-EMP-001',
        department: 'Leadership',
        designation: 'Founder & Super Administrator',
        specialization: 'System Architecture, Full-Stack & Cloud',
        is_available_for_consultation: true,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userMap['tech.lead@techxprojecthub.in'],
        employee_code: 'TX-EMP-002',
        department: 'Engineering',
        designation: 'Senior Technical Lead',
        specialization: 'MERN Stack, Python, AI/ML & Java',
        is_available_for_consultation: true,
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userMap['support@techxprojecthub.in'],
        employee_code: 'TX-EMP-003',
        department: 'Student Success',
        designation: 'Support Executive',
        specialization: 'Project Setup, Documentation & Payments',
        is_available_for_consultation: false,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('student_profiles', [
      {
        user_id: userMap['aarav.patel@student.edu.in'],
        college_name: 'L.D. College of Engineering, Ahmedabad',
        course: 'B.E. Computer Engineering',
        academic_year: 'Final Year (Sem 8)',
        city: 'Ahmedabad',
        state: 'Gujarat',
        billing_address: 'Navrangpura, Ahmedabad, Gujarat 380015',
        created_at: now,
        updated_at: now,
      },
      {
        user_id: userMap['priya.shah@student.edu.in'],
        college_name: 'GLS University, Ahmedabad',
        course: 'MCA',
        academic_year: 'Final Year (Sem 4)',
        city: 'Ahmedabad',
        state: 'Gujarat',
        billing_address: 'Ellisbridge, Ahmedabad, Gujarat 380006',
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('user_roles', [
      { user_id: userMap['admin@techxprojecthub.in'], role_id: roleMap['SUPER_ADMIN'], created_at: now, updated_at: now },
      { user_id: userMap['tech.lead@techxprojecthub.in'], role_id: roleMap['TECHNICAL_EMPLOYEE'], created_at: now, updated_at: now },
      { user_id: userMap['support@techxprojecthub.in'], role_id: roleMap['SUPPORT_EXECUTIVE'], created_at: now, updated_at: now },
      { user_id: userMap['aarav.patel@student.edu.in'], role_id: roleMap['STUDENT'], created_at: now, updated_at: now },
      { user_id: userMap['priya.shah@student.edu.in'], role_id: roleMap['STUDENT'], created_at: now, updated_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('user_roles', null, {});
    await queryInterface.bulkDelete('student_profiles', null, {});
    await queryInterface.bulkDelete('admin_profiles', null, {});
    await queryInterface.bulkDelete('users', null, {});
    await queryInterface.bulkDelete('role_permissions', null, {});
    await queryInterface.bulkDelete('permissions', null, {});
    await queryInterface.bulkDelete('roles', null, {});
  },
};
