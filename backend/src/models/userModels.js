const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      uuid: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, allowNull: false, unique: true },
      fullName: { type: DataTypes.STRING(150), allowNull: false, field: 'full_name' },
      email: { type: DataTypes.STRING(180), allowNull: false, unique: true },
      mobile: { type: DataTypes.STRING(20), allowNull: true },
      passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: 'password_hash' },
      roleType: { type: DataTypes.ENUM('STUDENT', 'ADMIN'), allowNull: false, defaultValue: 'STUDENT', field: 'role_type' },
      status: { type: DataTypes.ENUM('ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION'), allowNull: false, defaultValue: 'ACTIVE' },
      emailVerified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'email_verified' },
      emailVerificationToken: { type: DataTypes.STRING(255), allowNull: true, field: 'email_verification_token' },
      emailVerificationExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'email_verification_expires_at' },
      passwordResetToken: { type: DataTypes.STRING(255), allowNull: true, field: 'password_reset_token' },
      passwordResetExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'password_reset_expires_at' },
      failedLoginAttempts: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'failed_login_attempts' },
      lockedUntil: { type: DataTypes.DATE, allowNull: true, field: 'locked_until' },
      lastLoginAt: { type: DataTypes.DATE, allowNull: true, field: 'last_login_at' },
      avatarUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'avatar_url' },
    },
    {
      tableName: 'users',
      paranoid: true,
      deletedAt: 'deleted_at',
      defaultScope: {
        attributes: { exclude: ['passwordHash', 'emailVerificationToken', 'passwordResetToken'] },
      },
      scopes: {
        withSecrets: { attributes: {} },
      },
    }
  );

  const StudentProfile = sequelize.define(
    'StudentProfile',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      collegeName: { type: DataTypes.STRING(255), allowNull: true, field: 'college_name' },
      course: { type: DataTypes.STRING(100), allowNull: true },
      academicYear: { type: DataTypes.STRING(50), allowNull: true, field: 'academic_year' },
      city: { type: DataTypes.STRING(100), allowNull: true },
      state: { type: DataTypes.STRING(100), allowNull: true, defaultValue: 'Gujarat' },
      billingAddress: { type: DataTypes.TEXT, allowNull: true, field: 'billing_address' },
      gstin: { type: DataTypes.STRING(20), allowNull: true },
    },
    { tableName: 'student_profiles' }
  );

  const AdminProfile = sequelize.define(
    'AdminProfile',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true, field: 'user_id' },
      employeeCode: { type: DataTypes.STRING(50), allowNull: false, unique: true, field: 'employee_code' },
      department: { type: DataTypes.STRING(100), allowNull: true },
      designation: { type: DataTypes.STRING(100), allowNull: true },
      specialization: { type: DataTypes.STRING(255), allowNull: true },
      isAvailableForConsultation: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_available_for_consultation',
      },
    },
    { tableName: 'admin_profiles' }
  );

  const Role = sequelize.define(
    'Role',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      displayName: { type: DataTypes.STRING(120), allowNull: false, field: 'display_name' },
      description: { type: DataTypes.STRING(255), allowNull: true },
      isSystem: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_system' },
    },
    { tableName: 'roles' }
  );

  const Permission = sequelize.define(
    'Permission',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      code: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      module: { type: DataTypes.STRING(60), allowNull: false },
      description: { type: DataTypes.STRING(255), allowNull: true },
    },
    { tableName: 'permissions' }
  );

  const RolePermission = sequelize.define(
    'RolePermission',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      roleId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'role_id' },
      permissionId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'permission_id' },
    },
    { tableName: 'role_permissions' }
  );

  const UserRole = sequelize.define(
    'UserRole',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      roleId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'role_id' },
    },
    { tableName: 'user_roles' }
  );

  const RefreshToken = sequelize.define(
    'RefreshToken',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'user_id' },
      tokenHash: { type: DataTypes.STRING(255), allowNull: false, unique: true, field: 'token_hash' },
      jti: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      replacedByJti: { type: DataTypes.STRING(100), allowNull: true, field: 'replaced_by_jti' },
      ipAddress: { type: DataTypes.STRING(64), allowNull: true, field: 'ip_address' },
      userAgent: { type: DataTypes.STRING(500), allowNull: true, field: 'user_agent' },
      expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
      revokedAt: { type: DataTypes.DATE, allowNull: true, field: 'revoked_at' },
    },
    { tableName: 'refresh_tokens' }
  );

  return { User, StudentProfile, AdminProfile, Role, Permission, RolePermission, UserRole, RefreshToken };
};
