import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { adminService } from '../../services/adminService.js';
import { mediaService } from '../../services/mediaService.js';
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
  HiOutlineSearch, 
  HiOutlinePencil, 
  HiOutlineTrash, 
  HiOutlineExternalLink,
  HiOutlineStar,
  HiOutlinePhotograph,
  HiOutlineX
} from 'react-icons/hi';
import { FaGithub } from 'react-icons/fa';

const CATEGORIES = ['AI/GenAI', 'Full-Stack', 'Backend', 'Systems', 'Mobile', 'Other'];

export const AdminProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Project Image upload states
  const [projectImages, setProjectImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const toast = useToast();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await adminService.getProjects();
      setProjects(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreateModal = () => {
    setEditingProject(null);
    setProjectImages([]);
    reset({
      title: '',
      slug: '',
      category: 'AI/GenAI',
      shortDescription: '',
      detailedDescription: '',
      technologies: [],
      highlights: [],
      githubUrl: '',
      liveUrl: '',
      startDate: '',
      endDate: '',
      displayOrder: 0,
      featured: false,
      published: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (proj) => {
    setEditingProject(proj);
    setProjectImages(proj.images || []);
    reset({
      title: proj.title,
      slug: proj.slug,
      category: proj.category || 'AI/GenAI',
      shortDescription: proj.shortDescription || '',
      detailedDescription: proj.detailedDescription || '',
      technologies: proj.technologies || [],
      highlights: proj.highlights || [],
      githubUrl: proj.githubUrl || '',
      liveUrl: proj.liveUrl || '',
      startDate: proj.startDate ? proj.startDate.split('T')[0] : '',
      endDate: proj.endDate ? proj.endDate.split('T')[0] : '',
      displayOrder: proj.displayOrder ?? 0,
      featured: proj.featured ?? false,
      published: proj.published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);
    try {
      const res = await mediaService.uploadMultipleImages(files, 'portfolio/projects');
      const uploadedAssets = res.data.map((asset) => ({
        url: asset.url,
        publicId: asset.publicId,
      }));
      setProjectImages((prev) => [...prev, ...uploadedAssets]);
      toast.success(`${uploadedAssets.length} image(s) uploaded to Cloudinary`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload project screenshot');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index) => {
    setProjectImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder || 0),
        images: projectImages,
      };

      if (editingProject) {
        const res = await adminService.updateProject(editingProject._id, payload);
        setProjects((prev) =>
          prev.map((p) => (p._id === editingProject._id ? res.data : p))
        );
        toast.success(`Project "${formData.title}" updated successfully!`);
      } else {
        const res = await adminService.createProject(payload);
        setProjects((prev) => [res.data, ...prev]);
        toast.success(`Project "${formData.title}" created successfully!`);
      }

      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Operation failed');
    }
  };

  const confirmDelete = (proj) => {
    setProjectToDelete(proj);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteProject(projectToDelete._id);
      setProjects((prev) => prev.filter((p) => p._id !== projectToDelete._id));
      toast.success(`Project "${projectToDelete.title}" deleted.`);
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete project');
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleFeatured = async (proj) => {
    try {
      const res = await adminService.updateProject(proj._id, {
        featured: !proj.featured,
      });
      setProjects((prev) =>
        prev.map((p) => (p._id === proj._id ? res.data : p))
      );
      toast.info(`Featured status updated for ${proj.title}`);
    } catch (err) {
      toast.error('Failed to toggle featured flag');
    }
  };

  const togglePublished = async (proj) => {
    try {
      const res = await adminService.updateProject(proj._id, {
        published: !proj.published,
      });
      setProjects((prev) =>
        prev.map((p) => (p._id === proj._id ? res.data : p))
      );
      toast.info(`Visibility updated for ${proj.title}`);
    } catch (err) {
      toast.error('Failed to toggle publish flag');
    }
  };

  // Filter projects
  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.technologies?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All' || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Project Inventory</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Projects Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Create, edit, showcase, and manage your full-stack & AI engineering portfolios.
          </p>
        </div>

        <Button
          variant="primary"
          onClick={openCreateModal}
          leftIcon={<HiOutlinePlus className="w-5 h-5" />}
        >
          Add New Project
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search projects or tech stacks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<HiOutlineSearch className="w-4 h-4" />}
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Projects List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading verified projects...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Get started by clicking 'Add New Project' or try clearing your filters."
          actionText="Create Project"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((p) => (
            <Card key={p._id} className="flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
              {/* Header & Badges */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="primary" size="sm">{p.category}</Badge>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(p)}
                      title={p.featured ? 'Remove featured' : 'Mark featured'}
                      className={`p-1 rounded-lg border transition-colors ${
                        p.featured
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                          : 'bg-slate-900 text-slate-600 border-slate-800 hover:text-amber-400'
                      }`}
                    >
                      <HiOutlineStar className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublished(p)}
                      title={p.published ? 'Unpublish' : 'Publish'}
                    >
                      <Badge variant={p.published ? 'emerald' : 'default'} size="sm">
                        {p.published ? 'Live' : 'Draft'}
                      </Badge>
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-100 line-clamp-1">{p.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {p.shortDescription}
                </p>
              </div>

              {/* Technologies */}
              <div className="flex flex-wrap gap-1">
                {p.technologies?.slice(0, 5).map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-900 text-slate-300 border border-slate-800"
                  >
                    {tech}
                  </span>
                ))}
                {p.technologies?.length > 5 && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-500">
                    +{p.technologies.length - 5}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400">
                  {p.githubUrl && (
                    <a href={p.githubUrl} target="_blank" rel="noreferrer" className="hover:text-white">
                      <FaGithub className="w-4 h-4" />
                    </a>
                  )}
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noreferrer" className="hover:text-blue-400">
                      <HiOutlineExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditModal(p)}
                    leftIcon={<HiOutlinePencil className="w-3.5 h-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => confirmDelete(p)}
                  >
                    <HiOutlineTrash className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? `Edit Project: ${editingProject.title}` : 'Add New Portfolio Project'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Project Title"
              required
              placeholder="e.g. Deep Research AI"
              {...register('title', { required: 'Title is required' })}
            />
            
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Category
              </label>
              <select
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                {...register('category')}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Custom URL Slug (Optional)"
              placeholder="deep-research-ai"
              {...register('slug')}
            />

            <Input
              label="Display Order (Lower = First)"
              type="number"
              placeholder="0"
              {...register('displayOrder')}
            />

            <Input
              label="GitHub Repository URL"
              placeholder="https://github.com/..."
              {...register('githubUrl')}
            />

            <Input
              label="Live Demo / Deployment URL"
              placeholder="https://..."
              {...register('liveUrl')}
            />
          </div>

          <Input
            label="Short Summary"
            required
            placeholder="One-line summary for project cards..."
            {...register('shortDescription', { required: true })}
          />

          <Input
            label="Detailed Description (Markdown Supported)"
            isTextarea
            rows={4}
            placeholder="In-depth explanation of system architecture, swarm decomposition, and RAG pipelines..."
            {...register('detailedDescription')}
          />

          {/* Multi-Tag Inputs for Technologies & Highlights */}
          <Controller
            control={control}
            name="technologies"
            render={({ field }) => (
              <MultiTagInput
                label="Technologies Used"
                tags={field.value || []}
                onChange={field.onChange}
                placeholder="e.g. React.js, FastAPI, Qdrant, Neo4j (Press Enter)"
              />
            )}
          />

          <Controller
            control={control}
            name="highlights"
            render={({ field }) => (
              <MultiTagInput
                label="Project Highlights & Accomplishments (Bullets)"
                tags={field.value || []}
                onChange={field.onChange}
                placeholder="e.g. Built serverless 22-agent swarm with DAG decomposition (Press Enter)"
              />
            )}
          />

          {/* Project Images (Cloudinary) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Project Screenshots (Cloudinary)
            </label>
            
            <div className="flex flex-wrap gap-3">
              {projectImages.map((img, idx) => {
                const imgUrl = typeof img === 'string' ? img : img.url;
                return (
                  <div key={idx} className="relative w-28 h-20 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 group">
                    <img src={imgUrl} alt="Project screenshot" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-rose-600/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <HiOutlineX className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              <label className="w-28 h-20 rounded-xl border-2 border-dashed border-slate-700 hover:border-blue-500 bg-slate-900/50 hover:bg-slate-900 flex flex-col items-center justify-center cursor-pointer transition-colors text-slate-400 hover:text-blue-400">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                {uploadingImages ? (
                  <Loader size="sm" color="primary" />
                ) : (
                  <>
                    <HiOutlinePhotograph className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-medium">+ Add Image</span>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex items-center gap-6 pt-2 border-t border-slate-800">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                {...register('featured')}
              />
              <span className="text-xs font-medium text-slate-300">Featured on Home Page</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                {...register('published')}
              />
              <span className="text-xs font-medium text-slate-300">Published (Visible Publicly)</span>
            </label>
          </div>

          {/* Submit Footer */}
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
              {editingProject ? 'Save Project' : 'Create Project'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Project?"
        message={`Are you sure you want to permanently delete "${projectToDelete?.title}"? All associated Cloudinary screenshots will be deleted.`}
        confirmText="Delete Project"
        isLoading={isDeleting}
      />
    </div>
  );
};
