const crypto = require('crypto');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const { notifyUser } = require('./notificationService');
const { recordAudit } = require('../middleware/auditLog');
const {
  sequelize,
  Consultation,
  ConsultationSlot,
  ConsultationAssignment,
  Order,
  OrderItem,
  Project,
  ProgrammingLanguage,
  Setting,
  User,
} = require('../models');

async function listAvailableSlots(dateFrom = null) {
  const today = dateFrom || new Date().toISOString().slice(0, 10);
  const slots = await ConsultationSlot.findAll({
    where: {
      isActive: true,
      slotDate: { [Op.gte]: today },
    },
    include: [{ model: User, as: 'assignedAdmin', attributes: ['id', 'fullName'] }],
    order: [['slotDate', 'ASC'], ['startTime', 'ASC']],
  });
  return slots.filter((s) => s.bookedCount < s.maxBookings);
}

async function createConsultationBooking(payload, currentUser = null, req = null) {
  const feeSetting = await Setting.findOne({ where: { settingKey: 'default_consultation_fee' } });
  const durSetting = await Setting.findOne({ where: { settingKey: 'default_consultation_duration' } });
  const defaultFee = feeSetting ? Number(feeSetting.settingValue) : 499;
  const defaultDuration = durSetting ? Number(durSetting.settingValue) : 45;

  const booking = await sequelize.transaction(async (t) => {
    let slot = null;
    let preferredDate = payload.preferredDate;
    let preferredTime = payload.preferredTime;
    let durationMinutes = defaultDuration;
    let chargeAmount = defaultFee;

    if (payload.slotId) {
      slot = await ConsultationSlot.findByPk(payload.slotId, { lock: t.LOCK.UPDATE, transaction: t });
      if (!slot || !slot.isActive) {
        throw new AppError('Selected consultation slot is unavailable', 400, 'SLOT_UNAVAILABLE');
      }
      if (slot.bookedCount >= slot.maxBookings) {
        throw new AppError('Selected consultation slot is already fully booked', 409, 'SLOT_ALREADY_BOOKED');
      }
      preferredDate = slot.slotDate;
      preferredTime = `${slot.startTime.slice(0, 5)} - ${slot.endTime.slice(0, 5)} IST`;
      durationMinutes = slot.durationMinutes;
      chargeAmount = Number(slot.consultationFee);
      await slot.increment('bookedCount', { transaction: t });
    } else {
      // Prevent duplicate booking for the same date/time by the same user/email
      const duplicate = await Consultation.findOne({
        where: {
          preferredDate,
          preferredTime,
          visitorEmail: payload.visitorEmail,
          status: { [Op.notIn]: ['CANCELLED', 'REJECTED'] },
        },
        transaction: t,
      });
      if (duplicate) {
        throw new AppError('You already have an active consultation booking for this date and time', 409, 'DUPLICATE_BOOKING');
      }
    }

    let billingMode = 'PAID';
    let paymentStatus = chargeAmount > 0 ? 'PENDING' : 'NOT_REQUIRED';
    let orderId = null;

    if (payload.orderItemId && currentUser) {
      const orderItem = await OrderItem.findOne({
        where: { id: payload.orderItemId, accessGranted: true },
        include: [{ model: Order, as: 'order', where: { userId: currentUser.id, status: 'PAID' }, required: true }],
        lock: t.LOCK.UPDATE,
        transaction: t,
      });
      if (!orderItem) {
        throw new AppError('Purchased package item not found for entitlement', 404, 'ORDER_ITEM_NOT_FOUND');
      }
      if (orderItem.consultationsUsed >= orderItem.consultationsEntitled) {
        throw new AppError('All package-included consultation sessions have been used', 400, 'CONSULTATION_QUOTA_EXCEEDED');
      }
      await orderItem.increment('consultationsUsed', { transaction: t });
      billingMode = 'PACKAGE_INCLUDED';
      chargeAmount = 0;
      paymentStatus = 'NOT_REQUIRED';
      orderId = orderItem.orderId;
    }

    const bookingCode = `TXPH-CON-${Date.now().toString().slice(-6)}${crypto.randomInt(10, 99)}`;
    const created = await Consultation.create(
      {
        bookingCode,
        userId: currentUser ? currentUser.id : null,
        visitorName: payload.visitorName,
        visitorEmail: payload.visitorEmail,
        visitorMobile: payload.visitorMobile,
        collegeName: payload.collegeName || null,
        course: payload.course || null,
        projectId: payload.projectId || null,
        languageId: payload.languageId || null,
        slotId: slot ? slot.id : null,
        orderItemId: payload.orderItemId || null,
        orderId,
        consultationType: payload.consultationType,
        billingMode,
        chargeAmount,
        paymentStatus,
        preferredDate,
        preferredTime,
        durationMinutes,
        message: payload.message || null,
        status: billingMode === 'PACKAGE_INCLUDED' ? 'CONFIRMED' : 'PENDING',
      },
      { transaction: t }
    );

    if (slot && slot.assignedAdminId) {
      await ConsultationAssignment.create(
        {
          consultationId: created.id,
          adminUserId: slot.assignedAdminId,
          notes: 'Auto-assigned from consultation slot',
          isActive: true,
        },
        { transaction: t }
      );
    }

    return created;
  });

  if (currentUser) {
    await notifyUser({
      userId: currentUser.id,
      title: `Consultation ${booking.bookingCode} Booked`,
      message: `Your consultation request for ${booking.preferredDate} (${booking.preferredTime}) has been recorded.`,
      category: 'CONSULTATION',
      actionUrl: '/student/consultations',
    });
  }

  await recordAudit({
    actorId: currentUser ? currentUser.id : null,
    action: 'CONSULTATION_BOOKED',
    entityType: 'Consultation',
    entityId: booking.id,
    req,
  });

  return booking;
}

async function rescheduleByStudent(userId, consultationId, { preferredDate, preferredTime, slotId = null }) {
  return sequelize.transaction(async (t) => {
    const consultation = await Consultation.findOne({ where: { id: consultationId, userId }, lock: t.LOCK.UPDATE, transaction: t });
    if (!consultation) throw new AppError('Consultation not found', 404, 'NOT_FOUND');
    if (['COMPLETED', 'CANCELLED', 'REJECTED'].includes(consultation.status)) {
      throw new AppError(`Cannot reschedule a ${consultation.status.toLowerCase()} consultation`, 400, 'RESCHEDULE_NOT_ALLOWED');
    }

    const maxSetting = await Setting.findOne({ where: { settingKey: 'max_reschedules_allowed' } });
    const maxAllowed = maxSetting ? Number(maxSetting.settingValue) : 2;
    if (consultation.rescheduleCount >= maxAllowed) {
      throw new AppError(`Maximum reschedules (${maxAllowed}) reached`, 400, 'RESCHEDULE_LIMIT_REACHED');
    }

    if (consultation.slotId) {
      await ConsultationSlot.decrement('bookedCount', { where: { id: consultation.slotId }, transaction: t });
    }

    let nextDate = preferredDate;
    let nextTime = preferredTime;
    if (slotId) {
      const slot = await ConsultationSlot.findByPk(slotId, { lock: t.LOCK.UPDATE, transaction: t });
      if (!slot || !slot.isActive || slot.bookedCount >= slot.maxBookings) {
        throw new AppError('Target slot is unavailable', 400, 'SLOT_UNAVAILABLE');
      }
      await slot.increment('bookedCount', { transaction: t });
      nextDate = slot.slotDate;
      nextTime = `${slot.startTime.slice(0, 5)} - ${slot.endTime.slice(0, 5)} IST`;
    }

    await consultation.update(
      {
        slotId: slotId || null,
        preferredDate: nextDate,
        preferredTime: nextTime,
        status: 'RESCHEDULED',
        rescheduleCount: consultation.rescheduleCount + 1,
      },
      { transaction: t }
    );
    return consultation;
  });
}

async function cancelByStudent(userId, consultationId) {
  return sequelize.transaction(async (t) => {
    const consultation = await Consultation.findOne({ where: { id: consultationId, userId }, lock: t.LOCK.UPDATE, transaction: t });
    if (!consultation) throw new AppError('Consultation not found', 404, 'NOT_FOUND');
    if (['COMPLETED', 'CANCELLED'].includes(consultation.status)) {
      throw new AppError(`Cannot cancel a ${consultation.status.toLowerCase()} consultation`, 400, 'CANCEL_NOT_ALLOWED');
    }

    if (consultation.slotId) {
      await ConsultationSlot.decrement('bookedCount', { where: { id: consultation.slotId }, transaction: t });
    }
    if (consultation.orderItemId && consultation.billingMode === 'PACKAGE_INCLUDED') {
      await OrderItem.decrement('consultationsUsed', { where: { id: consultation.orderItemId }, transaction: t });
    }

    await consultation.update({ status: 'CANCELLED' }, { transaction: t });
    return consultation;
  });
}

module.exports = {
  listAvailableSlots,
  createConsultationBooking,
  rescheduleByStudent,
  cancelByStudent,
};
