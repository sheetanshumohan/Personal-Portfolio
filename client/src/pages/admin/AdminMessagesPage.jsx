import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService.js';
import { useToast } from '../../hooks/useToast.js';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Input } from '../../components/common/Input.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog.jsx';
import { 
  HiOutlineMail, 
  HiOutlineSearch, 
  HiOutlineTrash, 
  HiOutlineReply,
  HiOutlinePaperAirplane,
  HiOutlineCheckCircle,
  HiOutlineClock
} from 'react-icons/hi';

const STATUS_TABS = ['all', 'unread', 'read', 'replied', 'archived'];

export const AdminMessagesPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selected message & reply states
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  
  // Delete modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const toast = useToast();

  const loadMessages = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab !== 'all') params.status = activeTab;
      if (searchTerm) params.search = searchTerm;

      const res = await adminService.getMessages(params);
      setMessages(res.data?.messages || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadMessages();
  };

  const openMessageDetail = async (msg) => {
    setSelectedMessage(msg);
    setReplyText('');
    setIsDetailModalOpen(true);

    // Auto mark as read if unread
    if (msg.status === 'unread') {
      try {
        await adminService.updateMessageStatus(msg._id, 'read');
        setMessages((prev) =>
          prev.map((m) => (m._id === msg._id ? { ...m, status: 'read' } : m))
        );
      } catch (err) {
        console.warn('Failed to auto-mark message as read:', err);
      }
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await adminService.updateMessageStatus(id, newStatus);
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, status: newStatus } : m))
      );
      if (selectedMessage && selectedMessage._id === id) {
        setSelectedMessage((prev) => ({ ...prev, status: newStatus }));
      }
      toast.info(`Message status changed to ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update message status');
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Please write a reply message before sending');
      return;
    }

    setIsSendingReply(true);
    try {
      const res = await adminService.replyToMessage(selectedMessage._id, {
        replyMessage: replyText.trim(),
        subject: `Re: ${selectedMessage.subject}`,
      });

      const updated = res.data;
      setSelectedMessage(updated);
      setMessages((prev) =>
        prev.map((m) => (m._id === updated._id ? updated : m))
      );
      setReplyText('');
      toast.success(`Reply email dispatched to ${updated.email}!`);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to send reply email');
    } finally {
      setIsSendingReply(false);
    }
  };

  const confirmDelete = (msg) => {
    setMessageToDelete(msg);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!messageToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteMessage(messageToDelete._id);
      setMessages((prev) => prev.filter((m) => m._id !== messageToDelete._id));
      if (selectedMessage?._id === messageToDelete._id) {
        setIsDetailModalOpen(false);
      }
      toast.success('Message deleted.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete message');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'unread':
        return <Badge variant="rose" size="sm">Unread</Badge>;
      case 'read':
        return <Badge variant="default" size="sm">Read</Badge>;
      case 'replied':
        return <Badge variant="emerald" size="sm">Replied</Badge>;
      case 'archived':
        return <Badge variant="amber" size="sm">Archived</Badge>;
      default:
        return <Badge size="sm">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Inbound Inquiries & Recruiter Inbox</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Contact Messages & Replies
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Read inbound opportunities, manage folder states, and dispatch verified email replies.
          </p>
        </div>
      </div>

      {/* Search & Tabs */}
      <Card className="p-4 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Search sender, email, subject, or message content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<HiOutlineSearch className="w-4 h-4" />}
            />
          </div>
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-800/80 pt-3">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors shrink-0 ${
                activeTab === tab
                  ? 'bg-purple-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </Card>

      {/* Messages List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading messages...</p>
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={<HiOutlineMail className="w-6 h-6" />}
          title="No messages in this view"
          description="Messages received from portfolio visitors will automatically appear here."
        />
      ) : (
        <Card className="divide-y divide-slate-800/80 p-0 overflow-hidden">
          {messages.map((msg) => (
            <div
              key={msg._id}
              onClick={() => openMessageDetail(msg)}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-colors ${
                msg.status === 'unread'
                  ? 'bg-purple-500/5 hover:bg-purple-500/10'
                  : 'hover:bg-slate-900/50'
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold truncate ${msg.status === 'unread' ? 'text-white' : 'text-slate-300'}`}>
                    {msg.name}
                  </span>
                  <span className="text-xs text-slate-500 font-mono hidden sm:inline">
                    &lt;{msg.email}&gt;
                  </span>
                  {getStatusBadge(msg.status)}
                </div>
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {msg.subject}
                </p>
                <p className="text-xs text-slate-400 line-clamp-1">
                  {msg.message}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11px] text-slate-500 font-mono">
                  {new Date(msg.createdAt).toLocaleDateString()}
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    confirmDelete(msg);
                  }}
                >
                  <HiOutlineTrash className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Message Detail & Reply Composer Modal */}
      {selectedMessage && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Inquiry from ${selectedMessage.name}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            {/* Sender Metadata Box */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Sender Metadata</span>
                {getStatusBadge(selectedMessage.status)}
              </div>
              <p className="text-sm font-bold text-slate-100">{selectedMessage.name}</p>
              <p className="text-xs text-blue-400 font-mono">{selectedMessage.email}</p>
              <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 font-mono pt-1">
                <span>Received: {new Date(selectedMessage.createdAt).toLocaleString()}</span>
                {selectedMessage.ipAddress && <span>IP: {selectedMessage.ipAddress}</span>}
              </div>
            </div>

            {/* Subject & Message Content */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-slate-200">
                Subject: {selectedMessage.subject}
              </h4>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                {selectedMessage.message}
              </div>
            </div>

            {/* Previous Reply Thread (if already replied) */}
            {selectedMessage.replyText && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                  <span className="flex items-center gap-1.5">
                    <HiOutlineCheckCircle className="w-4 h-4" />
                    <span>Admin Reply Sent</span>
                  </span>
                  {selectedMessage.repliedAt && (
                    <span className="font-mono text-[11px] text-slate-400">
                      {new Date(selectedMessage.repliedAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.replyText}
                </p>
              </div>
            )}

            {/* Reply Composer */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <HiOutlineReply className="w-4 h-4 text-blue-400" />
                <span>Compose Reply to {selectedMessage.name}</span>
              </h4>

              <textarea
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Hi ${selectedMessage.name},\n\nThank you for reaching out regarding...`}
                className="w-full p-3.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Or open external email client (mailto)
                </a>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSendReply}
                  isLoading={isSendingReply}
                  rightIcon={<HiOutlinePaperAirplane className="w-3.5 h-3.5 rotate-90" />}
                >
                  Send Verified Email Reply
                </Button>
              </div>
            </div>

            {/* Status Manager Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400">Status:</span>
                {['unread', 'read', 'replied', 'archived'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => updateStatus(selectedMessage._id, status)}
                    className={`px-2.5 py-1 rounded text-xs capitalize transition-colors ${
                      selectedMessage.status === status
                        ? 'bg-blue-600 text-white font-bold'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDetailModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Inbound Message?"
        message="Are you sure you want to permanently delete this contact inquiry?"
        isLoading={isDeleting}
      />
    </div>
  );
};
