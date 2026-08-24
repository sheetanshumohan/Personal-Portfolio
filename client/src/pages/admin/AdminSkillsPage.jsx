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
  HiOutlineStar,
  HiOutlineCode,
  HiOutlineServer,
  HiOutlineDatabase,
  HiOutlineSparkles,
  HiOutlineChip,
  HiOutlineTerminal,
  HiOutlineCloudUpload,
  HiOutlineDesktopComputer
} from 'react-icons/hi';

const SKILL_CATEGORIES = [
  'Languages',
  'Frontend',
  'Backend',
  'Databases',
  'AI/ML & GenAI',
  'Core CS',
  'Developer Tools',
  'Deployment',
];

const CATEGORY_META = {
  Languages: {
    icon: HiOutlineCode,
    badgeVariant: 'primary',
    bgBadge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    description: 'Programming languages & runtime environments',
  },
  Frontend: {
    icon: HiOutlineDesktopComputer,
    badgeVariant: 'cyan',
    bgBadge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    description: 'UI frameworks, styling libraries, and state management',
  },
  Backend: {
    icon: HiOutlineServer,
    badgeVariant: 'emerald',
    bgBadge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    description: 'Server frameworks, REST APIs, and microservices',
  },
  Databases: {
    icon: HiOutlineDatabase,
    badgeVariant: 'amber',
    bgBadge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    description: 'Relational, NoSQL, and vector databases',
  },
  'AI/ML & GenAI': {
    icon: HiOutlineSparkles,
    badgeVariant: 'purple',
    bgBadge: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    description: 'LLMs, LangChain, Multi-Agent systems, and RAG pipelines',
  },
  'Core CS': {
    icon: HiOutlineChip,
    badgeVariant: 'rose',
    bgBadge: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    description: 'Data structures, algorithms, OS, DBMS, and CN fundamentals',
  },
  'Developer Tools': {
    icon: HiOutlineTerminal,
    badgeVariant: 'default',
    bgBadge: 'bg-slate-500/10 text-slate-300 border-slate-500/20',
    description: 'Version control, API clients, and IDE environments',
  },
  Deployment: {
    icon: HiOutlineCloudUpload,
    badgeVariant: 'cyan',
    bgBadge: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    description: 'Cloud hosting, containerization, and serverless platforms',
  },
};

export const AdminSkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [skillToDelete, setSkillToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadSkills = async () => {
    setLoading(true);
    try {
      const res = await adminService.getSkills();
      setSkills(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const openCreateModal = (preselectedCategory = 'Languages') => {
    setEditingSkill(null);
    reset({
      name: '',
      category: typeof preselectedCategory === 'string' && preselectedCategory !== 'All' ? preselectedCategory : 'Languages',
      proficiency: 90,
      displayOrder: 0,
      featured: true,
      icon: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingSkill(skill);
    reset({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency ?? 90,
      displayOrder: skill.displayOrder ?? 0,
      featured: skill.featured ?? false,
      icon: skill.icon || '',
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        proficiency: Number(formData.proficiency || (editingSkill?.proficiency ?? 90)),
        displayOrder: Number(formData.displayOrder || 0),
      };

      if (editingSkill) {
        const res = await adminService.updateSkill(editingSkill._id, payload);
        setSkills((prev) =>
          prev.map((s) => (s._id === editingSkill._id ? res.data : s))
        );
        toast.success(`Skill "${formData.name}" updated!`);
      } else {
        const res = await adminService.createSkill(payload);
        setSkills((prev) => [...prev, res.data]);
        toast.success(`Skill "${formData.name}" created!`);
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Operation failed');
    }
  };

  const confirmDelete = (skill) => {
    setSkillToDelete(skill);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!skillToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteSkill(skillToDelete._id);
      setSkills((prev) => prev.filter((s) => s._id !== skillToDelete._id));
      toast.success(`Skill "${skillToDelete.name}" deleted.`);
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete skill');
    } finally {
      setIsDeleting(false);
    }
  };

  // Group skills by category
  const categoriesToDisplay = activeTab === 'All' 
    ? Array.from(new Set([...SKILL_CATEGORIES, ...skills.map(s => s.category).filter(Boolean)]))
    : [activeTab];

  const totalSkillsCount = skills.length;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="primary">Technical Taxonomy</Badge>
            <span className="text-xs font-mono text-slate-400">({totalSkillsCount} total skills)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Skills & Competencies
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Categorized and structured skills matrix powering the interactive public portfolio.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={() => openCreateModal(activeTab === 'All' ? 'Languages' : activeTab)}
          leftIcon={<HiOutlinePlus className="w-5 h-5" />}
        >
          Add New Skill
        </Button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('All')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === 'All'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          <span>All Categories</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
            {totalSkillsCount}
          </span>
        </button>

        {SKILL_CATEGORIES.map((cat) => {
          const count = skills.filter(s => s.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveTab(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5 ${
                activeTab === cat
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <span>{cat}</span>
              {count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-800/80 text-slate-300 font-mono">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Grouped Skills View */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading categorized skills...</p>
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          title="No skills found"
          description="You haven't configured any technical skills yet."
          actionText="Add First Skill"
          onAction={() => openCreateModal('Languages')}
        />
      ) : (
        <div className="space-y-8">
          {categoriesToDisplay.map((catName) => {
            const categorySkills = skills
              .filter((s) => s.category === catName)
              .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

            const meta = CATEGORY_META[catName] || {
              icon: HiOutlineCode,
              badgeVariant: 'primary',
              bgBadge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
              description: 'Technical competencies and tools',
            };
            const IconComponent = meta.icon;

            if (categorySkills.length === 0 && activeTab !== 'All') {
              return (
                <EmptyState
                  key={catName}
                  title={`No ${catName} skills configured`}
                  description={`Click below to add your first skill in ${catName}.`}
                  actionText={`Add ${catName} Skill`}
                  onAction={() => openCreateModal(catName)}
                />
              );
            }

            if (categorySkills.length === 0 && activeTab === 'All') {
              return null;
            }

            return (
              <div 
                key={catName} 
                className="p-5 sm:p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-5"
              >
                {/* Category Group Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${meta.bgBadge}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-white tracking-tight">{catName}</h2>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          {categorySkills.length} {categorySkills.length === 1 ? 'skill' : 'skills'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{meta.description}</p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openCreateModal(catName)}
                    leftIcon={<HiOutlinePlus className="w-4 h-4" />}
                    className="self-start sm:self-auto text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 border border-blue-500/20"
                  >
                    Add to {catName}
                  </Button>
                </div>

                {/* Skills Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {categorySkills.map((s) => (
                    <div
                      key={s._id}
                      className="group p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500/80 shrink-0" />
                        <div className="truncate">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-slate-200 group-hover:text-white truncate">
                              {s.name}
                            </span>
                            {s.featured && (
                              <HiOutlineStar className="w-3.5 h-3.5 text-amber-400 shrink-0" title="Featured Skill" />
                            )}
                          </div>
                          {s.displayOrder !== undefined && s.displayOrder > 0 && (
                            <span className="text-[10px] font-mono text-slate-500">
                              Order #{s.displayOrder}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                          title="Edit Skill"
                        >
                          <HiOutlinePencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(s)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete Skill"
                        >
                          <HiOutlineTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSkill ? `Edit Skill: ${editingSkill.name}` : 'Add Technical Skill'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Skill Name"
            required
            placeholder="e.g. LangGraph, React.js, PostgreSQL"
            {...register('name', { required: true })}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Category Group
            </label>
            <select
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
              {...register('category')}
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Display Order (Lower = First)"
            type="number"
            placeholder="0"
            {...register('displayOrder')}
          />

          <label className="flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
              {...register('featured')}
            />
            <span className="text-xs font-medium text-slate-300">
              Feature in Public Header & Highlights
            </span>
          </label>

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
              {editingSkill ? 'Save Skill' : 'Create Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Skill?"
        message={`Are you sure you want to remove "${skillToDelete?.name}" from your skills taxonomy?`}
        confirmText="Yes, Delete Skill"
        isLoading={isDeleting}
      />
    </div>
  );
};
