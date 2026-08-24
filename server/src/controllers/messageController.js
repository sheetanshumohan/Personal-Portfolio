import { ContactMessage } from '../models/ContactMessage.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  sendAdminContactNotification,
  sendAdminReplyToVisitor,
} from '../services/emailService.js';

/**
 * @desc    Submit new contact inquiry from public portfolio
 * @route   POST /api/messages
 * @access  Public (Rate Limited)
 */
export const submitMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
  const userAgent = req.headers['user-agent'] || '';

  // Duplicate Check: Check if identical inquiry from this email exists in last 60s
  const recentDuplicate = await ContactMessage.findOne({
    email,
    message,
    createdAt: { $gte: new Date(Date.now() - 60 * 1000) },
  });

  if (recentDuplicate) {
    return ApiResponse.success(
      res,
      recentDuplicate,
      'Your message has already been received. Thank you!'
    );
  }

  // 1. Persist to MongoDB source of truth
  const contactRecord = await ContactMessage.create({
    name,
    email,
    subject,
    message,
    ipAddress: typeof ipAddress === 'string' ? ipAddress.split(',')[0].trim() : '',
    userAgent,
    status: 'unread',
  });

  // 2. Dispatch Email Notification to Admin (Non-blocking / Graceful failure)
  sendAdminContactNotification({
    name,
    email,
    subject,
    message,
    createdAt: contactRecord.createdAt,
  }).catch((emailErr) => {
    console.warn(`[Notification Warning] Could not dispatch email alert: ${emailErr.message}`);
  });

  return ApiResponse.created(
    res,
    contactRecord,
    'Message sent successfully! Kush will review your inquiry shortly.'
  );
});

/**
 * @desc    Get all messages with search, filter, and pagination for Admin
 * @route   GET /api/admin/messages
 * @access  Admin
 */
export const getMessages = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 50 } = req.query;

  const query = {};
  if (status && status !== 'all') {
    query.status = status;
  }

  if (search && search.trim()) {
    const term = search.trim();
    const regex = new RegExp(term, 'i');
    query.$or = [
      { name: regex },
      { email: regex },
      { subject: regex },
      { message: regex },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const messages = await ContactMessage.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const total = await ContactMessage.countDocuments(query);
  const unreadCount = await ContactMessage.countDocuments({ status: 'unread' });

  return ApiResponse.success(
    res,
    {
      messages,
      unreadCount,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)) || 1,
        limit: Number(limit),
      },
    },
    'Messages retrieved successfully'
  );
});

/**
 * @desc    Get single message details
 * @route   GET /api/admin/messages/:id
 * @access  Admin
 */
export const getMessageById = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    throw ApiError.notFound('Contact message not found');
  }
  return ApiResponse.success(res, message, 'Message details retrieved');
});

/**
 * @desc    Update message status (unread, read, replied, archived)
 * @route   PATCH /api/admin/messages/:id
 * @access  Admin
 */
export const updateMessageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['unread', 'read', 'replied', 'archived'];

  if (!validStatuses.includes(status)) {
    throw ApiError.badRequest(`Invalid status. Allowed values: ${validStatuses.join(', ')}`);
  }

  const message = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!message) {
    throw ApiError.notFound('Contact message not found');
  }

  return ApiResponse.success(res, message, `Message marked as ${status}`);
});

/**
 * @desc    Send email reply to visitor and update message status
 * @route   POST /api/admin/messages/:id/reply
 * @access  Admin
 */
export const replyToMessage = asyncHandler(async (req, res) => {
  const { replyMessage, subject } = req.body;

  if (!replyMessage || typeof replyMessage !== 'string' || replyMessage.trim().length < 2) {
    throw ApiError.badRequest('Reply message content is required');
  }

  const message = await ContactMessage.findById(req.params.id);
  if (!message) {
    throw ApiError.notFound('Contact message not found');
  }

  const emailSubject = subject || `Re: ${message.subject}`;

  // 1. Send Email through configured sender
  try {
    await sendAdminReplyToVisitor({
      to: message.email,
      visitorName: message.name,
      subject: emailSubject,
      replyMessage: replyMessage.trim(),
      originalMessage: message.message,
    });
  } catch (err) {
    throw ApiError.internal(`Failed to deliver email reply to ${message.email}: ${err.message}`);
  }

  // 2. Safely record reply state in database
  message.status = 'replied';
  message.replyText = replyMessage.trim();
  message.repliedAt = new Date();
  await message.save();

  return ApiResponse.success(
    res,
    message,
    `Reply successfully sent to ${message.email}`
  );
});

/**
 * @desc    Delete contact message
 * @route   DELETE /api/admin/messages/:id
 * @access  Admin
 */
export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) {
    throw ApiError.notFound('Contact message not found');
  }
  return ApiResponse.success(res, null, 'Message deleted successfully');
});
