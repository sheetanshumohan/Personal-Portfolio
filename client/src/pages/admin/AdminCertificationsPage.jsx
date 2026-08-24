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
import { ImageUploader } from '../../components/admin/ImageUploader.jsx';
import { 
  HiOutlinePlus, 
  HiOutlineBadgeCheck, 
  HiOutlinePencil, 
  HiOutlineTrash, 
  HiOutlineExternalLink 
} from 'react-icons/hi';

export const AdminCertificationsPage = () => {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [certImage, setCertImage] = useState(null);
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

  const loadCertifications = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCertifications();
      setCertifications(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load certifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertifications();
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setCertImage(null);
    reset({
      name: '',
      issuingOrganization: '',
      issueDate: '',
      credentialUrl: '',
      description: '',
      displayOrder: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setCertImage(item.image ? { url: item.image, publicId: item.imagePublicId } : null);
    reset({
      name: item.name,
      issuingOrganization: item.issuingOrganization,
      issueDate: item.issueDate ? item.issueDate.split('T')[0] : '',
      credentialUrl: item.credentialUrl || '',
      description: item.description || '',
      displayOrder: item.displayOrder ?? 0,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        image: certImage?.url || '',
        imagePublicId: certImage?.publicId || '',
        displayOrder: Number(formData.displayOrder || 0),
      };

      if (editingItem) {
        const res = await adminService.updateCertification(editingItem._id, payload);
        setCertifications((prev) =>
          prev.map((c) => (c._id === editingItem._id ? res.data : c))
        );
        toast.success(`Certification "${formData.name}" updated!`);
      } else {
        const res = await adminService.createCertification(payload);
        setCertifications((prev) => [...prev, res.data]);
        toast.success(`Certification "${formData.name}" added!`);
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Operation failed');
    }
  };

  const confirmDelete = (item) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteCertification(itemToDelete._id);
      setCertifications((prev) => prev.filter((c) => c._id !== itemToDelete._id));
      toast.success('Certification removed.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete certification');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Verified Credentials</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Certifications
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Professional certifications and accredited technical bootcamps.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<HiOutlinePlus className="w-5 h-5" />}
        >
          Add Certification
        </Button>
      </div>

      {/* Certifications Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading certifications...</p>
        </div>
      ) : certifications.length === 0 ? (
        <EmptyState
          icon={<HiOutlineBadgeCheck className="w-6 h-6" />}
          title="No certifications added"
          description="Showcase bootcamps and verified certifications."
          actionText="Add Certification"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.map((item) => (
            <Card key={item._id} className="flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="primary" size="sm">Verified</Badge>
                  {item.credentialUrl && (
                    <a
                      href={item.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <span>View Credential</span>
                      <HiOutlineExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-100">{item.name}</h3>
                <p className="text-xs font-semibold text-cyan-400">{item.issuingOrganization}</p>
                {item.description && (
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEditModal(item)}
                  leftIcon={<HiOutlinePencil className="w-3.5 h-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => confirmDelete(item)}
                >
                  <HiOutlineTrash className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Certification' : 'Add Certification'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Certification Name / Title"
            required
            placeholder="e.g. Graph Algorithms Bootcamp"
            {...register('name', { required: true })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Issuing Organization"
              required
              placeholder="e.g. AlgoUniversity & Programmiz"
              {...register('issuingOrganization', { required: true })}
            />
            <Input
              label="Issue Date"
              type="date"
              {...register('issueDate')}
            />
          </div>

          <Input
            label="Credential Verification URL"
            placeholder="https://..."
            {...register('credentialUrl')}
          />

          <Input
            label="Description / Key Skills Acquired"
            isTextarea
            rows={3}
            placeholder="Brief overview of algorithms, graph theory, or concepts mastered..."
            {...register('description')}
          />

          <ImageUploader
            label="Certificate Badge / Image (Optional)"
            value={certImage}
            onChange={setCertImage}
            folder="portfolio/certifications"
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
              {editingItem ? 'Save Changes' : 'Add Certification'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Certification?"
        message={`Are you sure you want to remove "${itemToDelete?.name}"?`}
        isLoading={isDeleting}
      />
    </div>
  );
};
