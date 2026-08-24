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
  HiOutlineAcademicCap, 
  HiOutlinePencil, 
  HiOutlineTrash,
  HiOutlineLocationMarker
} from 'react-icons/hi';

export const AdminEducationPage = () => {
  const [education, setEducation] = useState([]);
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

  const loadEducation = async () => {
    setLoading(true);
    try {
      const res = await adminService.getEducation();
      setEducation(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load education entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEducation();
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    reset({
      institution: '',
      degree: 'Bachelor of Technology (B.Tech)',
      fieldOfStudy: 'Computer Science and Engineering',
      startYear: 2023,
      endYear: 2027,
      grade: '9.16/10.0 CGPA',
      location: 'Kota, Rajasthan',
      coursework: [
        'Data Structures & Algorithms',
        'Database Management Systems',
        'Computer Networks',
        'Operating Systems',
        'Object-Oriented Programming',
      ],
      description: '',
      displayOrder: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    reset({
      institution: item.institution,
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy,
      startYear: item.startYear,
      endYear: item.endYear,
      grade: item.grade || '',
      location: item.location || '',
      coursework: item.coursework || [],
      description: item.description || '',
      displayOrder: item.displayOrder ?? 0,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        startYear: Number(formData.startYear),
        endYear: formData.endYear ? Number(formData.endYear) : undefined,
        displayOrder: Number(formData.displayOrder || 0),
      };

      if (editingItem) {
        const res = await adminService.updateEducation(editingItem._id, payload);
        setEducation((prev) =>
          prev.map((e) => (e._id === editingItem._id ? res.data : e))
        );
        toast.success(`Education entry updated!`);
      } else {
        const res = await adminService.createEducation(payload);
        setEducation((prev) => [res.data, ...prev]);
        toast.success(`Education entry added!`);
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
      await adminService.deleteEducation(itemToDelete._id);
      setEducation((prev) => prev.filter((e) => e._id !== itemToDelete._id));
      toast.success('Education entry deleted.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete education entry');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Academic Background</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Education Timeline
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage academic degrees, CGPA/grades, and relevant university coursework.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<HiOutlinePlus className="w-5 h-5" />}
        >
          Add Education
        </Button>
      </div>

      {/* Timeline List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading education entries...</p>
        </div>
      ) : education.length === 0 ? (
        <EmptyState
          title="No education entries"
          description="Add your university, institute, or degree information."
          actionText="Add Education"
          onAction={openCreateModal}
        />
      ) : (
        <div className="space-y-4">
          {education.map((item) => (
            <Card key={item._id} className="p-6 space-y-4 hover:border-slate-700 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <HiOutlineAcademicCap className="w-5 h-5 text-blue-400" />
                    <h3 className="text-lg font-bold text-slate-100">{item.institution}</h3>
                    {item.grade && (
                      <Badge variant="emerald" size="sm">{item.grade}</Badge>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-300">
                    {item.degree} in {item.fieldOfStudy}
                  </p>
                  <p className="text-xs text-slate-500 font-mono">
                    {item.startYear} – {item.endYear || 'Present'} • {item.location}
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

              {/* Coursework Tags */}
              {item.coursework?.length > 0 && (
                <div className="pt-3 border-t border-slate-800/80 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Relevant Coursework:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.coursework.map((course, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-900 text-blue-300 border border-slate-800"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Education Entry' : 'Add Education Entry'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Institution / University"
              required
              placeholder="e.g. Indian Institute of Information Technology, Kota"
              {...register('institution', { required: true })}
            />
            <Input
              label="Location"
              placeholder="e.g. Kota, Rajasthan"
              {...register('location')}
            />
            <Input
              label="Degree"
              required
              placeholder="e.g. Bachelor of Technology (B.Tech)"
              {...register('degree', { required: true })}
            />
            <Input
              label="Field of Study / Major"
              required
              placeholder="e.g. Computer Science and Engineering"
              {...register('fieldOfStudy', { required: true })}
            />
            <Input
              label="Start Year"
              type="number"
              required
              placeholder="2023"
              {...register('startYear', { required: true })}
            />
            <Input
              label="End Year (or Expected)"
              type="number"
              placeholder="2027"
              {...register('endYear')}
            />
            <Input
              label="Grade / CGPA"
              placeholder="e.g. 9.16 / 10.0 CGPA"
              {...register('grade')}
            />
            <Input
              label="Display Order"
              type="number"
              placeholder="0"
              {...register('displayOrder')}
            />
          </div>

          <Controller
            control={control}
            name="coursework"
            render={({ field }) => (
              <MultiTagInput
                label="Core Coursework"
                tags={field.value || []}
                onChange={field.onChange}
                placeholder="e.g. Data Structures & Algorithms, DBMS, Operating Systems"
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
              {editingItem ? 'Save Changes' : 'Add Entry'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Education Entry?"
        message={`Are you sure you want to remove ${itemToDelete?.institution}?`}
        isLoading={isDeleting}
      />
    </div>
  );
};
