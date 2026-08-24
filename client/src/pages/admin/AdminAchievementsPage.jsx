import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
  HiOutlinePlus, 
  HiOutlinePencil, 
  HiOutlineTrash, 
  HiOutlineExternalLink,
  HiOutlineCalendar,
  HiOutlineCheckCircle,
  HiOutlineBadgeCheck
} from 'react-icons/hi';
import { FaTrophy, FaAward, FaMedal } from 'react-icons/fa';

export const AdminAchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Achievements' | 'Certifications'
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // { ...data, recordType: 'achievement' | 'certification' }
  const [modalType, setModalType] = useState('achievement'); // 'achievement' | 'certification'
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadData = async () => {
    setLoading(true);
    try {
      const [achRes, certRes] = await Promise.allSettled([
        adminService.getAchievements(),
        adminService.getCertifications(),
      ]);

      setAchievements(achRes.status === 'fulfilled' ? achRes.value.data || [] : []);
      setCertifications(certRes.status === 'fulfilled' ? certRes.value.data || [] : []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load achievements and certifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = (type = 'achievement') => {
    setEditingItem(null);
    setModalType(type);
    reset({
      recordType: type,
      title: '',
      organization: '',
      date: '',
      description: '',
      credentialUrl: '',
      displayOrder: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item, type) => {
    setEditingItem({ ...item, recordType: type });
    setModalType(type);
    reset({
      recordType: type,
      title: item.title || item.name || '',
      organization: item.organization || item.issuingOrganization || '',
      date: item.date ? item.date.split('T')[0] : (item.issueDate ? item.issueDate.split('T')[0] : ''),
      description: item.description || '',
      credentialUrl: item.credentialUrl || '',
      displayOrder: item.displayOrder ?? 0,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      const currentType = formData.recordType || modalType;

      if (currentType === 'achievement') {
        const payload = {
          title: formData.title,
          organization: formData.organization,
          date: formData.date,
          description: formData.description,
          credentialUrl: formData.credentialUrl,
          displayOrder: Number(formData.displayOrder || 0),
        };

        if (editingItem && editingItem.recordType === 'achievement') {
          const res = await adminService.updateAchievement(editingItem._id, payload);
          setAchievements((prev) =>
            prev.map((a) => (a._id === editingItem._id ? res.data : a))
          );
          toast.success(`Achievement "${formData.title}" updated!`);
        } else {
          const res = await adminService.createAchievement(payload);
          setAchievements((prev) => [...prev, res.data]);
          toast.success(`Achievement "${formData.title}" added!`);
        }
      } else {
        // Certification
        const payload = {
          name: formData.title,
          issuingOrganization: formData.organization,
          issueDate: formData.date,
          description: formData.description,
          credentialUrl: formData.credentialUrl,
          displayOrder: Number(formData.displayOrder || 0),
        };

        if (editingItem && editingItem.recordType === 'certification') {
          const res = await adminService.updateCertification(editingItem._id, payload);
          setCertifications((prev) =>
            prev.map((c) => (c._id === editingItem._id ? res.data : c))
          );
          toast.success(`Certification "${formData.title}" updated!`);
        } else {
          const res = await adminService.createCertification(payload);
          setCertifications((prev) => [...prev, res.data]);
          toast.success(`Certification "${formData.title}" added!`);
        }
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Operation failed');
    }
  };

  const confirmDelete = (item, type) => {
    setItemToDelete({ ...item, recordType: type });
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      if (itemToDelete.recordType === 'achievement') {
        await adminService.deleteAchievement(itemToDelete._id);
        setAchievements((prev) => prev.filter((a) => a._id !== itemToDelete._id));
        toast.success('Achievement removed.');
      } else {
        await adminService.deleteCertification(itemToDelete._id);
        setCertifications((prev) => prev.filter((c) => c._id !== itemToDelete._id));
        toast.success('Certification removed.');
      }
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete item');
    } finally {
      setIsDeleting(false);
    }
  };

  // Combine lists with recordType tag
  const unifiedList = [
    ...achievements.map(a => ({ ...a, recordType: 'achievement' })),
    ...certifications.map(c => ({ ...c, title: c.name, organization: c.issuingOrganization, date: c.issueDate, recordType: 'certification' })),
  ];

  const filteredList = activeTab === 'All'
    ? unifiedList
    : activeTab === 'Achievements'
      ? unifiedList.filter(item => item.recordType === 'achievement')
      : unifiedList.filter(item => item.recordType === 'certification');

  const totalRecords = unifiedList.length;
  const verifiedCount = unifiedList.filter(item => Boolean(item.credentialUrl)).length;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber" icon={<FaTrophy className="w-3 h-3 text-amber-400" />}>
              Credentials & Accreditations
            </Badge>
            <span className="text-xs font-mono text-slate-400">({totalRecords} total records)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Certifications & Achievements
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Unified management for national competitions, hackathon podiums, and accredited technical certifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => openCreateModal('certification')}
            leftIcon={<HiOutlineBadgeCheck className="w-4 h-4 text-emerald-400" />}
          >
            Add Certification
          </Button>
          <Button
            variant="primary"
            onClick={() => openCreateModal('achievement')}
            leftIcon={<HiOutlinePlus className="w-4 h-4" />}
          >
            Add Achievement
          </Button>
        </div>
      </div>

      {/* Summary Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
            <FaMedal className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{totalRecords}</div>
            <div className="text-xs text-slate-400">Total Credentials</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <FaTrophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{achievements.length}</div>
            <div className="text-xs text-slate-400">Achievements & Awards</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <HiOutlineBadgeCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{certifications.length}</div>
            <div className="text-xs text-slate-400">Accredited Certifications</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <HiOutlineCheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">{verifiedCount}</div>
            <div className="text-xs text-slate-400">Verified Proof Links</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('All')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'All'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <span>All Records</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 font-mono">
            {totalRecords}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Achievements')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'Achievements'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <FaTrophy className="w-3 h-3 text-amber-400" />
          <span>Achievements</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 font-mono">
            {achievements.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('Certifications')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 shrink-0 ${
            activeTab === 'Certifications'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <HiOutlineBadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Certifications</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 font-mono">
            {certifications.length}
          </span>
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading credentials...</p>
        </div>
      ) : filteredList.length === 0 ? (
        <EmptyState
          icon={<FaTrophy className="w-6 h-6 text-amber-400" />}
          title="No credentials found"
          description={`No records configured under ${activeTab}.`}
          actionText="Add New Record"
          onAction={() => openCreateModal('achievement')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredList.map((item) => {
            const isAch = item.recordType === 'achievement';
            return (
              <div 
                key={item._id} 
                className={`p-5 rounded-2xl bg-slate-900/80 border transition-all flex flex-col justify-between space-y-4 relative group ${
                  isAch ? 'border-amber-500/20 hover:border-amber-500/40' : 'border-emerald-500/20 hover:border-emerald-500/40'
                }`}
              >
                {/* Card Header & Content */}
                <div className="space-y-3">
                  {/* Meta Row: Type Badge + Org + Date */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isAch ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                          <FaTrophy className="w-2.5 h-2.5" />
                          <span>Achievement</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <HiOutlineBadgeCheck className="w-3 h-3" />
                          <span>Certification</span>
                        </span>
                      )}

                      <span className="text-xs text-slate-400 truncate max-w-[140px]">
                        {item.organization || 'Verified'}
                      </span>
                    </div>

                    {item.date && (
                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 shrink-0 bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700/50">
                        <HiOutlineCalendar className="w-3 h-3 text-slate-400" />
                        <span>{new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <div className="flex items-start gap-2.5 pt-1">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                      isAch ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {isAch ? <FaAward className="w-3.5 h-3.5" /> : <HiOutlineBadgeCheck className="w-4 h-4" />}
                    </div>
                    <h3 className="text-base font-bold text-slate-100 leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                  </div>

                  {/* Description */}
                  {item.description && (
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 pl-9">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Card Footer Bar */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 mt-auto">
                  <div>
                    {item.credentialUrl ? (
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 px-2.5 py-1 rounded-lg transition-colors"
                      >
                        <span>Verification</span>
                        <HiOutlineExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-600 font-mono">No link attached</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditModal(item, item.recordType)}
                      className="p-1.5 h-8 w-8 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10"
                      title="Edit Record"
                    >
                      <HiOutlinePencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => confirmDelete(item, item.recordType)}
                      className="p-1.5 h-8 w-8 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete Record"
                    >
                      <HiOutlineTrash className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Unified Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingItem
            ? `Edit ${editingItem.recordType === 'achievement' ? 'Achievement' : 'Certification'}`
            : `Add New ${modalType === 'achievement' ? 'Achievement' : 'Certification'}`
        }
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Record Classification <span className="text-rose-400">*</span>
            </label>
            <select
              {...register('recordType')}
              disabled={Boolean(editingItem)}
              onChange={(e) => setModalType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-slate-100 focus:border-blue-500 focus:outline-none disabled:opacity-60"
            >
              <option value="achievement">Achievement / Award / Competition Podium</option>
              <option value="certification">Accredited Course / Bootcamp Certification</option>
            </select>
          </div>

          <Input
            label={modalType === 'achievement' ? 'Achievement / Honor Title' : 'Certification Name'}
            required
            placeholder={
              modalType === 'achievement'
                ? 'e.g. Amazon MLSS 2026 Selection, Flipkart-Grid-8.0 Finalist'
                : 'e.g. AlgoUniversity Full-Stack & System Design Bootcamp'
            }
            {...register('title', { required: true })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={modalType === 'achievement' ? 'Host / Organization' : 'Issuing Organization'}
              placeholder={modalType === 'achievement' ? 'e.g. Amazon, Flipkart, DAICCT' : 'e.g. AlgoUniversity, Coursera'}
              {...register('organization')}
            />
            <Input
              label="Date / Year"
              type="date"
              {...register('date')}
            />
          </div>

          <Input
            label="Proof / Certificate Link"
            placeholder="https://..."
            {...register('credentialUrl')}
          />

          <Input
            label="Detailed Description"
            isTextarea
            rows={3}
            placeholder="Describe the ranking, problem milestone, skills verified, or project selection details..."
            {...register('description')}
          />

          <Input
            label="Display Order (Lower = First)"
            type="number"
            placeholder="0"
            {...register('displayOrder')}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
            >
              {editingItem ? 'Save Changes' : 'Create Record'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title={`Delete ${itemToDelete?.recordType === 'achievement' ? 'Achievement' : 'Certification'}?`}
        message={`Are you sure you want to remove "${itemToDelete?.title || itemToDelete?.name}"?`}
        confirmText="Yes, Delete Record"
        isLoading={isDeleting}
      />
    </div>
  );
};
