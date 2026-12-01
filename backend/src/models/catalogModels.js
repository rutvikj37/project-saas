const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define(
    'Category',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      slug: { type: DataTypes.STRING(140), allowNull: false, unique: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      icon: { type: DataTypes.STRING(80), allowNull: true },
      displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'display_order' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'categories' }
  );

  const ProgrammingLanguage = sequelize.define(
    'ProgrammingLanguage',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      relatedTechnologies: { type: DataTypes.JSON, allowNull: true, field: 'related_technologies' },
      icon: { type: DataTypes.STRING(80), allowNull: true },
      colorHex: { type: DataTypes.STRING(20), allowNull: true, defaultValue: '#2563EB', field: 'color_hex' },
      displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'display_order' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'programming_languages' }
  );

  const Project = sequelize.define(
    'Project',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      projectCode: { type: DataTypes.STRING(30), allowNull: false, unique: true, field: 'project_code' },
      title: { type: DataTypes.STRING(200), allowNull: false },
      slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
      shortDescription: { type: DataTypes.STRING(500), allowNull: false, field: 'short_description' },
      fullDescription: { type: DataTypes.TEXT('long'), allowNull: true, field: 'full_description' },
      abstract: { type: DataTypes.TEXT('long'), allowNull: true },
      categoryId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'category_id' },
      languageId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'language_id' },
      difficulty: { type: DataTypes.ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED'), allowNull: false, defaultValue: 'INTERMEDIATE' },
      projectType: { type: DataTypes.ENUM('MINI', 'MAJOR', 'FINAL_YEAR'), allowNull: false, defaultValue: 'MAJOR', field: 'project_type' },
      status: { type: DataTypes.ENUM('DRAFT', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'), allowNull: false, defaultValue: 'DRAFT' },
      isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_featured' },
      isTrending: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_trending' },
      thumbnailUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'thumbnail_url' },
      architectureDiagramUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'architecture_diagram_url' },
      erDiagramUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'er_diagram_url' },
      problemStatement: { type: DataTypes.TEXT('long'), allowNull: true, field: 'problem_statement' },
      objectives: { type: DataTypes.JSON, allowNull: true },
      keyFeatures: { type: DataTypes.JSON, allowNull: true, field: 'key_features' },
      modules: { type: DataTypes.JSON, allowNull: true },
      databaseInfo: { type: DataTypes.TEXT, allowNull: true, field: 'database_info' },
      architectureSummary: { type: DataTypes.TEXT, allowNull: true, field: 'architecture_summary' },
      hardwareRequirements: { type: DataTypes.TEXT, allowNull: true, field: 'hardware_requirements' },
      softwareRequirements: { type: DataTypes.TEXT, allowNull: true, field: 'software_requirements' },
      installationRequirements: { type: DataTypes.TEXT, allowNull: true, field: 'installation_requirements' },
      deliverablesSummary: { type: DataTypes.JSON, allowNull: true, field: 'deliverables_summary' },
      documentationInfo: { type: DataTypes.TEXT, allowNull: true, field: 'documentation_info' },
      pptInfo: { type: DataTypes.TEXT, allowNull: true, field: 'ppt_info' },
      sourceCodeInfo: { type: DataTypes.TEXT, allowNull: true, field: 'source_code_info' },
      demoAvailable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'demo_available' },
      salesCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'sales_count' },
      viewCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'view_count' },
      seoTitle: { type: DataTypes.STRING(200), allowNull: true, field: 'seo_title' },
      seoDescription: { type: DataTypes.STRING(500), allowNull: true, field: 'seo_description' },
      seoKeywords: { type: DataTypes.STRING(500), allowNull: true, field: 'seo_keywords' },
      ogImageUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'og_image_url' },
      createdBy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'created_by' },
    },
    { tableName: 'projects', paranoid: true, deletedAt: 'deleted_at' }
  );

  const ProjectTechnology = sequelize.define(
    'ProjectTechnology',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      layer: { type: DataTypes.ENUM('FRONTEND', 'BACKEND', 'DATABASE', 'FRAMEWORK', 'LIBRARY', 'TOOL'), allowNull: false },
      name: { type: DataTypes.STRING(100), allowNull: false },
    },
    { tableName: 'project_technologies' }
  );

  const ProjectImage = sequelize.define(
    'ProjectImage',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      imageUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'image_url' },
      caption: { type: DataTypes.STRING(255), allowNull: true },
      imageType: { type: DataTypes.ENUM('SCREENSHOT', 'ARCHITECTURE', 'ER_DIAGRAM', 'BANNER'), allowNull: false, defaultValue: 'SCREENSHOT', field: 'image_type' },
      displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'display_order' },
    },
    { tableName: 'project_images' }
  );

  const ProjectVideo = sequelize.define(
    'ProjectVideo',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      title: { type: DataTypes.STRING(200), allowNull: false },
      videoUrl: { type: DataTypes.STRING(500), allowNull: false, field: 'video_url' },
      thumbnailUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'thumbnail_url' },
      durationSeconds: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'duration_seconds' },
      isPrimary: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_primary' },
    },
    { tableName: 'project_videos' }
  );

  const ProjectFile = sequelize.define(
    'ProjectFile',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      fileCategory: {
        type: DataTypes.ENUM(
          'SOURCE_CODE',
          'DATABASE_SQL',
          'PPT',
          'ABSTRACT_PDF',
          'DOCUMENTATION_PDF',
          'INSTALLATION_GUIDE',
          'README',
          'ARCHITECTURE_DIAGRAM',
          'ADDITIONAL_RESOURCE'
        ),
        allowNull: false,
        field: 'file_category',
      },
      fileName: { type: DataTypes.STRING(255), allowNull: false, field: 'file_name' },
      storageKey: { type: DataTypes.STRING(500), allowNull: false, field: 'storage_key' },
      storageDriver: { type: DataTypes.ENUM('local', 's3'), allowNull: false, defaultValue: 'local', field: 'storage_driver' },
      mimeType: { type: DataTypes.STRING(120), allowNull: false, field: 'mime_type' },
      fileSizeBytes: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, defaultValue: 0, field: 'file_size_bytes' },
      version: { type: DataTypes.STRING(40), allowNull: false, defaultValue: '1.0.0' },
      minPackageTier: { type: DataTypes.ENUM('BASIC', 'GUIDED', 'PREMIUM'), allowNull: false, defaultValue: 'BASIC', field: 'min_package_tier' },
      isDemoAsset: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_demo_asset' },
      maxDownloads: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: 'max_downloads' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'project_files' }
  );

  const ProjectPackage = sequelize.define(
    'ProjectPackage',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      projectId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'project_id' },
      tier: { type: DataTypes.ENUM('BASIC', 'GUIDED', 'PREMIUM'), allowNull: false },
      name: { type: DataTypes.STRING(100), allowNull: false },
      tagline: { type: DataTypes.STRING(255), allowNull: true },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      discountPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'discount_price' },
      includedConsultations: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0, field: 'included_consultations' },
      supportDays: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 7, field: 'support_days' },
      certificateEligible: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'certificate_eligible' },
      exclusions: { type: DataTypes.JSON, allowNull: true },
      isPopular: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_popular' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
    },
    { tableName: 'project_packages' }
  );

  const PackageFeature = sequelize.define(
    'PackageFeature',
    {
      id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
      packageId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: 'package_id' },
      featureText: { type: DataTypes.STRING(255), allowNull: false, field: 'feature_text' },
      isIncluded: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_included' },
      displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'display_order' },
    },
    { tableName: 'package_features' }
  );

  return {
    Category,
    ProgrammingLanguage,
    Project,
    ProjectTechnology,
    ProjectImage,
    ProjectVideo,
    ProjectFile,
    ProjectPackage,
    PackageFeature,
  };
};
