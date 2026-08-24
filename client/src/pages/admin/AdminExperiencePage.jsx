import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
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
import { MultiTagInput } from '../../components/admin/MultiTagInput.jsx';
import { 
  HiOutlinePlus, 
  HiOutlineBriefcase, 
  HiOutlinePencil, 
  HiOutlineTrash 
} from 'react-icons/hi';

export const AdminExperiencePage = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const toast = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadExperience = async () => {
    setLoading(true);
    try {
      const res = await adminService.getExperience();
      setExperiences(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load experience records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperience();
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    reset({
      organization: '',
      role: '',
      employmentType: 'Internship',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: [],
      technologies: [],
      displayOrder: 0,
      published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    reset({
      organization: item.organization,
      role: item.role,
      employmentType: item.employmentType || 'Internship',
      location: item.location || '',
      startDate: item.startDate ? item.startDate.split('T')[0] : '',
      endDate: item.endDate ? item.endDate.split('T')[0] : '',
      current: item.current || false,
      description: item.description || [],
      technologies: item.technologies || [],
      displayOrder: item.displayOrder ?? 0,
      published: item.published ?? true,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder || 0),
      };

      if (editingItem) {
        const res = await adminService.updateExperience(editingItem._id, payload);
        setExperiences((prev) =>
          prev.map((e) => (e._id === editingItem._id ? res.data : e))
        );
        toast.success('Experience record updated!');
      } else {
        const res = await adminService.createExperience(payload);
        setExperiences((prev) => [res.data, ...prev]);
        toast.success('Experience record created!');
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
      await adminService.deleteExperience(itemToDelete._id);
      setExperiences((prev) => prev.filter((e) => e._id !== itemToDelete._id));
      toast.success('Experience record deleted.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete experience');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Career Timeline</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Work & Research Experience
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Internships, research fellowships, and engineering roles.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<HiOutlinePlus className="w-5 h-5" />}
        >
          Add Experience
        </Button>
      </div>

      {/* Experience List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading experience entries...</p>
        </div>
      ) : experiences.length === 0 ? (
        <EmptyState
          icon={<HiOutlineBriefcase className="w-6 h-6" />}
          title="No experience records"
          description="Add your internships, research positions, or software engineering experience."
          actionText="Add Experience"
          onAction={openCreateModal}
        />
      ) : (
        <div className="space-y-4">
          {experiences.map((item) => (
            <Card key={item._id} className="p-6 space-y-4 hover:border-slate-700 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-100">{item.role}</h3>
                    <Badge variant="primary" size="sm">{item.employmentType}</Badge>
                  </div>
                  <p className="text-sm font-semibold text-blue-400">{item.organization}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.location} • {item.current ? 'Present' : 'Completed'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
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
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Experience' : 'Add Experience Entry'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization / Company"
              required
              placeholder="e.g. AI Research Lab"
              {...register('organization', { required: true })}
            />
            <Input
              label="Job Role / Title"
              required
              placeholder="e.g. Machine Learning Engineering Intern"
              {...register('role', { required: true })}
            />
            <Input
              label="Location"
              placeholder="e.g. Remote / Bengaluru, India"
              {...register('location')}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Employment Type
              </label>
              <select
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                {...register('employmentType')}
              >
                {['Internship', 'Full-time', 'Part-time', 'Contract', 'Research'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <Input
              label="Start Date"
              type="date"
              {...register('startDate')}
            />
            <Input
              label="End Date"
              type="date"
              {...register('endDate')}
            />
          </div>

          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <MultiTagInput
                label="Accomplishments & Key Responsibilities"
                tags={field.value || []}
                onChange={field.onChange}
                placeholder="Type responsibility and press Enter..."
              />
            )}
          />

          <Controller
            control={control}
            name="technologies"
            render={({ field }) => (
              <MultiTagInput
                label="Technologies Used"
                tags={field.value || []}
                onChange={field.onChange}
                placeholder="e.g. Python, PyTorch, LangChain, Docker"
              />
            )}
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
              {editingItem ? 'Save Changes' : 'Add Experience'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Experience Entry?"
        message={`Are you sure you want to remove ${itemToDelete?.organization}?`}
        isLoading={isDeleting}
      />
    </div>
  );
};
