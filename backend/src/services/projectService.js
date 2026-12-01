const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const { slugify } = require('../utils/response');
const {
  sequelize,
  Project,
  Category,
  ProgrammingLanguage,
  ProjectTechnology,
  ProjectImage,
  ProjectVideo,
  ProjectFile,
  ProjectPackage,
  PackageFeature,
} = require('../models');

async function listPublicProjects(query = {}) {
  const {
    search,
    language,
    category,
    difficulty,
    projectType,
    technology,
    minPrice,
    maxPrice,
    featured,
    trending,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = query;

  const where = { status: 'PUBLISHED' };
  if (difficulty) where.difficulty = difficulty.toUpperCase();
  if (projectType) where.projectType = projectType.toUpperCase();
  if (featured === 'true' || featured === true) where.isFeatured = true;
  if (trending === 'true' || trending === true) where.isTrending = true;

  if (search) {
    const q = `%${search.trim()}%`;
    where[Op.or] = [
      { title: { [Op.like]: q } },
      { shortDescription: { [Op.like]: q } },
      { projectCode: { [Op.like]: q } },
    ];
  }

  const include = [
    {
      model: Category,
      as: 'category',
      attributes: ['id', 'name', 'slug', 'icon'],
      ...(category ? { where: { slug: category }, required: true } : {}),
    },
    {
      model: ProgrammingLanguage,
      as: 'language',
      attributes: ['id', 'name', 'slug', 'colorHex', 'icon'],
      ...(language ? { where: { slug: language }, required: true } : {}),
    },
    {
      model: ProjectTechnology,
      as: 'technologies',
      attributes: ['id', 'layer', 'name'],
      ...(technology ? { where: { name: { [Op.like]: `%${technology.trim()}%` } }, required: true } : {}),
    },
    {
      model: ProjectPackage,
      as: 'packages',
      where: { isActive: true },
      required: false,
      attributes: ['id', 'tier', 'name', 'price', 'discountPrice', 'includedConsultations', 'supportDays', 'certificateEligible', 'isPopular'],
    },
  ];

  let order = [['created_at', 'DESC']];
  if (sort === 'popular') order = [['sales_count', 'DESC'], ['view_count', 'DESC']];
  if (sort === 'oldest') order = [['created_at', 'ASC']];

  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await Project.findAndCountAll({
    where,
    include,
    distinct: true,
    order,
    limit: sort === 'price_asc' || sort === 'price_desc' || minPrice || maxPrice ? undefined : Number(limit),
    offset: sort === 'price_asc' || sort === 'price_desc' || minPrice || maxPrice ? undefined : offset,
  });

  const enriched = rows.map((row) => {
    const plain = row.toJSON();
    const basicPkg = (plain.packages || []).find((p) => p.tier === 'BASIC') || plain.packages?.[0];
    const startingPrice = basicPkg ? Number(basicPkg.discountPrice || basicPkg.price) : 0;
    return { ...plain, startingPrice };
  });

  let filtered = enriched;
  if (minPrice !== undefined && minPrice !== '') {
    filtered = filtered.filter((p) => p.startingPrice >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    filtered = filtered.filter((p) => p.startingPrice <= Number(maxPrice));
  }
  if (sort === 'price_asc') {
    filtered.sort((a, b) => a.startingPrice - b.startingPrice);
  } else if (sort === 'price_desc') {
    filtered.sort((a, b) => b.startingPrice - a.startingPrice);
  }

  if (sort === 'price_asc' || sort === 'price_desc' || minPrice || maxPrice) {
    const total = filtered.length;
    const paged = filtered.slice(offset, offset + Number(limit));
    return { rows: paged, total };
  }

  return { rows: filtered, total: count };
}

async function getPublicProjectBySlug(slug) {
  const project = await Project.findOne({
    where: { slug, status: 'PUBLISHED' },
    include: [
      { model: Category, as: 'category' },
      { model: ProgrammingLanguage, as: 'language' },
      { model: ProjectTechnology, as: 'technologies' },
      { model: ProjectImage, as: 'images', order: [['displayOrder', 'ASC']] },
      { model: ProjectVideo, as: 'videos' },
      {
        model: ProjectFile,
        as: 'files',
        where: { isActive: true },
        required: false,
        attributes: ['id', 'fileCategory', 'fileName', 'mimeType', 'fileSizeBytes', 'version', 'minPackageTier', 'isDemoAsset'],
      },
      {
        model: ProjectPackage,
        as: 'packages',
        where: { isActive: true },
        required: false,
        include: [{ model: PackageFeature, as: 'features', order: [['displayOrder', 'ASC']] }],
      },
    ],
  });

  if (!project) {
    throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  }

  await project.increment('viewCount');
  const plain = project.toJSON();
  const tierOrder = { BASIC: 1, GUIDED: 2, PREMIUM: 3 };
  plain.packages = (plain.packages || []).sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier]);
  return plain;
}

async function createOrUpdateProject(data, projectId = null, adminUserId = null) {
  return sequelize.transaction(async (t) => {
    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    let slug = baseSlug;
    if (!projectId) {
      const existing = await Project.findOne({ where: { slug }, transaction: t, paranoid: false });
      if (existing) slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const projectPayload = {
      projectCode: data.projectCode || `TXP-${Date.now().toString().slice(-6)}`,
      title: data.title,
      slug,
      shortDescription: data.shortDescription,
      fullDescription: data.fullDescription,
      abstract: data.abstract,
      categoryId: Number(data.categoryId),
      languageId: Number(data.languageId),
      difficulty: data.difficulty || 'INTERMEDIATE',
      projectType: data.projectType || 'MAJOR',
      status: data.status || 'DRAFT',
      isFeatured: Boolean(data.isFeatured),
      isTrending: Boolean(data.isTrending),
      thumbnailUrl: data.thumbnailUrl || `/api/public/media/project-thumb/${slug}.svg`,
      architectureDiagramUrl: data.architectureDiagramUrl || `/api/public/media/diagram/${slug}-arch.svg`,
      erDiagramUrl: data.erDiagramUrl || `/api/public/media/diagram/${slug}-er.svg`,
      problemStatement: data.problemStatement,
      objectives: data.objectives || [],
      keyFeatures: data.keyFeatures || [],
      modules: data.modules || [],
      databaseInfo: data.databaseInfo,
      architectureSummary: data.architectureSummary,
      hardwareRequirements: data.hardwareRequirements,
      softwareRequirements: data.softwareRequirements,
      installationRequirements: data.installationRequirements,
      deliverablesSummary: data.deliverablesSummary || [],
      documentationInfo: data.documentationInfo,
      pptInfo: data.pptInfo,
      sourceCodeInfo: data.sourceCodeInfo,
      demoAvailable: data.demoAvailable !== undefined ? Boolean(data.demoAvailable) : true,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      seoKeywords: data.seoKeywords,
      ogImageUrl: data.ogImageUrl,
    };

    let project;
    if (projectId) {
      project = await Project.findByPk(projectId, { transaction: t });
      if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
      await project.update(projectPayload, { transaction: t });
    } else {
      projectPayload.createdBy = adminUserId;
      project = await Project.create(projectPayload, { transaction: t });
    }

    if (Array.isArray(data.technologies)) {
      await ProjectTechnology.destroy({ where: { projectId: project.id }, transaction: t });
      if (data.technologies.length) {
        await ProjectTechnology.bulkCreate(
          data.technologies.map((tech) => ({ projectId: project.id, layer: tech.layer, name: tech.name })),
          { transaction: t }
        );
      }
    }

    if (Array.isArray(data.videos)) {
      await ProjectVideo.destroy({ where: { projectId: project.id }, transaction: t });
      if (data.videos.length) {
        await ProjectVideo.bulkCreate(
          data.videos.map((v, idx) => ({
            projectId: project.id,
            title: v.title || `${project.title} Demo`,
            videoUrl: v.videoUrl,
            thumbnailUrl: v.thumbnailUrl || project.thumbnailUrl,
            durationSeconds: v.durationSeconds || 120,
            isPrimary: idx === 0,
          })),
          { transaction: t }
        );
      }
    }

    if (Array.isArray(data.packages)) {
      for (const pkg of data.packages) {
        const [pkgRecord] = await ProjectPackage.findOrCreate({
          where: { projectId: project.id, tier: pkg.tier },
          defaults: {
            projectId: project.id,
            tier: pkg.tier,
            name: pkg.name || `${pkg.tier} Package`,
            tagline: pkg.tagline || '',
            price: Number(pkg.price),
            discountPrice: pkg.discountPrice ? Number(pkg.discountPrice) : null,
            includedConsultations: Number(pkg.includedConsultations || 0),
            supportDays: Number(pkg.supportDays || 7),
            certificateEligible: Boolean(pkg.certificateEligible),
            exclusions: pkg.exclusions || [],
            isPopular: Boolean(pkg.isPopular),
            isActive: pkg.isActive !== undefined ? Boolean(pkg.isActive) : true,
          },
          transaction: t,
        });

        await pkgRecord.update(
          {
            name: pkg.name || pkgRecord.name,
            tagline: pkg.tagline !== undefined ? pkg.tagline : pkgRecord.tagline,
            price: Number(pkg.price),
            discountPrice: pkg.discountPrice ? Number(pkg.discountPrice) : null,
            includedConsultations: Number(pkg.includedConsultations || 0),
            supportDays: Number(pkg.supportDays || 7),
            certificateEligible: Boolean(pkg.certificateEligible),
            exclusions: pkg.exclusions || [],
            isPopular: Boolean(pkg.isPopular),
            isActive: pkg.isActive !== undefined ? Boolean(pkg.isActive) : true,
          },
          { transaction: t }
        );

        if (Array.isArray(pkg.features)) {
          await PackageFeature.destroy({ where: { packageId: pkgRecord.id }, transaction: t });
          await PackageFeature.bulkCreate(
            pkg.features.map((f, idx) => ({
              packageId: pkgRecord.id,
              featureText: typeof f === 'string' ? f : f.featureText,
              isIncluded: typeof f === 'string' ? true : f.isIncluded !== false,
              displayOrder: idx + 1,
            })),
            { transaction: t }
          );
        }
      }
    } else if (!projectId) {
      // Create default 3 configurable tiers on brand-new project creation if omitted
      const defaults = [
        { tier: 'BASIC', name: 'Basic Package', price: 999, includedConsultations: 0, supportDays: 7, certificateEligible: false, isPopular: false, features: ['Source code', 'Database files', 'Project documentation', 'PPT presentation', 'Installation guide'] },
        { tier: 'GUIDED', name: 'Guided Package', price: 2499, includedConsultations: 1, supportDays: 30, certificateEligible: true, isPopular: true, features: ['Everything in Basic', '1 Project explanation session', 'Code walkthrough', 'Setup guidance', '30 days technical support'] },
        { tier: 'PREMIUM', name: 'Premium Package', price: 4999, includedConsultations: 3, supportDays: 60, certificateEligible: true, isPopular: false, features: ['Everything in Guided', '3 Consultation sessions', 'Architecture explanation', 'Customization guidance', 'Deployment assistance', 'Priority support'] },
      ];
      for (const d of defaults) {
        const createdPkg = await ProjectPackage.create(
          {
            projectId: project.id,
            tier: d.tier,
            name: d.name,
            price: d.price,
            includedConsultations: d.includedConsultations,
            supportDays: d.supportDays,
            certificateEligible: d.certificateEligible,
            isPopular: d.isPopular,
          },
          { transaction: t }
        );
        await PackageFeature.bulkCreate(
          d.features.map((ft, idx) => ({ packageId: createdPkg.id, featureText: ft, isIncluded: true, displayOrder: idx + 1 })),
          { transaction: t }
        );
      }
    }

    return project;
  });
}

async function duplicateProject(projectId, adminUserId) {
  const source = await Project.findByPk(projectId, {
    include: [
      { model: ProjectTechnology, as: 'technologies' },
      { model: ProjectVideo, as: 'videos' },
      { model: ProjectPackage, as: 'packages', include: [{ model: PackageFeature, as: 'features' }] },
    ],
  });
  if (!source) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');

  const plain = source.toJSON();
  return createOrUpdateProject(
    {
      ...plain,
      projectCode: `${plain.projectCode}-COPY-${Date.now().toString().slice(-3)}`,
      title: `${plain.title} (Copy)`,
      slug: `${plain.slug}-copy-${Date.now().toString().slice(-4)}`,
      status: 'DRAFT',
      isFeatured: false,
      technologies: plain.technologies,
      videos: plain.videos,
      packages: plain.packages,
    },
    null,
    adminUserId
  );
}

module.exports = {
  listPublicProjects,
  getPublicProjectBySlug,
  createOrUpdateProject,
  duplicateProject,
};
