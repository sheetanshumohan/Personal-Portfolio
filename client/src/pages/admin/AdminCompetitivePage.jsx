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
  HiOutlineSparkles,
  HiOutlineFire,
  HiOutlineRefresh,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle
} from 'react-icons/hi';
import { 
  SiLeetcode, 
  SiCodechef, 
  SiCodeforces, 
  SiGeeksforgeeks, 
  SiHackerrank 
} from 'react-icons/si';
import { FaCode } from 'react-icons/fa';

const getPlatformIcon = (platform) => {
  switch (platform) {
    case 'LeetCode': return <SiLeetcode className="w-5 h-5 text-amber-400" />;
    case 'CodeChef': return <SiCodechef className="w-5 h-5 text-purple-400" />;
    case 'Codeforces': return <SiCodeforces className="w-5 h-5 text-cyan-400" />;
    case 'GeeksforGeeks': return <SiGeeksforgeeks className="w-5 h-5 text-emerald-400" />;
    case 'HackerRank': return <SiHackerrank className="w-5 h-5 text-green-400" />;
    default: return <FaCode className="w-5 h-5 text-blue-400" />;
  }
};

export const AdminCompetitivePage = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncingProfileId, setSyncingProfileId] = useState(null);

  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCodingProfiles();
      setProfiles(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load competitive coding profiles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const handleSyncAll = async () => {
    setIsSyncingAll(true);
    try {
      const res = await adminService.syncCodingProfiles();
      toast.success(res.message || 'Synced all platforms from live APIs!');
      await loadProfiles();
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to sync profiles from external APIs');
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleSyncSingle = async (item) => {
    setSyncingProfileId(item._id);
    try {
      const res = await adminService.syncSingleCodingProfile(item._id);
      setProfiles((prev) =>
        prev.map((p) => (p._id === item._id ? res.data : p))
      );
      toast.success(`Live stats synced for ${item.platform} (@${item.username})!`);
    } catch (err) {
      console.error(err);
      toast.error(`Sync failed: ${err.message}`);
    } finally {
      setSyncingProfileId(null);
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    reset({
      platform: 'LeetCode',
      username: '',
      profileUrl: '',
      currentRating: '',
      maxRating: '',
      rankTitle: '',
      globalRank: '',
      problemsSolved: '',
      contestsAttended: '',
      badge: '',
      displayOrder: profiles.length + 1,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    reset({
      platform: item.platform,
      username: item.username,
      profileUrl: item.profileUrl,
      currentRating: item.currentRating ?? '',
      maxRating: item.maxRating ?? '',
      rankTitle: item.rankTitle || '',
      globalRank: item.globalRank || '',
      problemsSolved: item.problemsSolved ?? '',
      contestsAttended: item.contestsAttended ?? '',
      badge: item.badge || '',
      displayOrder: item.displayOrder ?? 0,
      isActive: item.isActive !== undefined ? item.isActive : true,
    });
    setIsModalOpen(true);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        currentRating: formData.currentRating !== '' ? Number(formData.currentRating) : 0,
        maxRating: formData.maxRating !== '' ? Number(formData.maxRating) : 0,
        problemsSolved: formData.problemsSolved !== '' ? Number(formData.problemsSolved) : 0,
        contestsAttended: formData.contestsAttended !== '' ? Number(formData.contestsAttended) : 0,
        displayOrder: Number(formData.displayOrder || 0),
        isActive: Boolean(formData.isActive),
      };

      if (editingItem) {
        const res = await adminService.updateCodingProfile(editingItem._id, payload);
        setProfiles((prev) =>
          prev.map((p) => (p._id === editingItem._id ? res.data : p))
        );
        toast.success(`Profile for ${formData.platform} updated successfully!`);
      } else {
        const res = await adminService.createCodingProfile(payload);
        setProfiles((prev) => [...prev, res.data]);
        toast.success(`Profile for ${formData.platform} added!`);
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
      await adminService.deleteCodingProfile(itemToDelete._id);
      setProfiles((prev) => prev.filter((p) => p._id !== itemToDelete._id));
      toast.success('Coding profile removed.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete profile');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary">Competitive Programming</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Coding Profiles & Live Ratings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Automatically synced from LeetCode, Codeforces, CodeChef, and GeeksforGeeks external APIs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleSyncAll}
            isLoading={isSyncingAll}
            leftIcon={<HiOutlineRefresh className={`w-4 h-4 ${isSyncingAll ? 'animate-spin' : ''}`} />}
          >
            {isSyncingAll ? 'Syncing APIs...' : 'Sync Live Stats'}
          </Button>

          <Button
            variant="primary"
            onClick={openCreateModal}
            leftIcon={<HiOutlinePlus className="w-5 h-5" />}
          >
            Add Platform Profile
          </Button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center space-y-3">
          <Loader size="xl" color="primary" />
          <p className="text-xs font-mono text-slate-400">Loading coding profiles...</p>
        </div>
      ) : profiles.length === 0 ? (
        <EmptyState
          icon={<HiOutlineFire className="w-6 h-6 text-amber-400" />}
          title="No coding profiles listed"
          description="Add your LeetCode, CodeChef, Codeforces, or GeeksforGeeks handles and ratings."
          actionText="Add Profile"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((item) => (
            <Card key={item._id} className="flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all bg-slate-900/70 border-slate-800">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getPlatformIcon(item.platform)}
                    <span className="font-bold text-white text-base">{item.platform}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {item.syncStatus === 'synced' && (
                      <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                        <HiOutlineCheckCircle className="w-3 h-3" />
                        <span>Live Synced</span>
                      </span>
                    )}
                    {item.syncStatus === 'failed' && (
                      <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1" title={item.syncError}>
                        <HiOutlineExclamationCircle className="w-3 h-3" />
                        <span>Sync Failed</span>
                      </span>
                    )}
                    {item.isActive ? (
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">Active</span>
                    ) : (
                      <span className="text-[10px] bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded-full font-semibold">Hidden</span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-mono text-slate-400">
                    Handle: <span className="text-slate-200 font-semibold">@{item.username}</span>
                  </p>
                  {item.rankTitle && (
                    <p className="text-xs text-amber-400 font-medium">
                      Rank / Title: {item.rankTitle}
                    </p>
                  )}
                  {item.lastSyncedAt && (
                    <p className="text-[11px] text-slate-500 font-mono">
                      Last API Sync: {new Date(item.lastSyncedAt).toLocaleString()}
                    </p>
                  )}
                </div>

                {/* Quick Stats Matrix */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
                  <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                    <div className="text-[10px] text-slate-400 uppercase">Rating</div>
                    <div className="text-sm font-bold text-blue-400">{item.currentRating || 'N/A'}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                    <div className="text-[10px] text-slate-400 uppercase">Peak</div>
                    <div className="text-sm font-bold text-purple-400">{item.maxRating || 'N/A'}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                    <div className="text-[10px] text-slate-400 uppercase">Solved</div>
                    <div className="text-sm font-bold text-emerald-400">{item.problemsSolved || 0}</div>
                  </div>
                </div>

                {item.profileUrl && (
                  <a
                    href={item.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-400 hover:underline flex items-center gap-1 pt-1"
                  >
                    <span>{item.profileUrl}</span>
                    <HiOutlineExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSyncSingle(item)}
                  isLoading={syncingProfileId === item._id}
                  leftIcon={<HiOutlineRefresh className={`w-3.5 h-3.5 ${syncingProfileId === item._id ? 'animate-spin' : ''}`} />}
                >
                  Sync API
                </Button>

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
        title={editingItem ? `Edit ${editingItem.platform} Profile` : 'Add Coding Platform Profile'}
        subtitle="Specify live ratings, badges, and problem stats"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Platform <span className="text-rose-400">*</span>
              </label>
              <select
                {...register('platform', { required: true })}
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="CodeChef">CodeChef</option>
                <option value="Codeforces">Codeforces</option>
                <option value="GeeksforGeeks">GeeksforGeeks</option>
                <option value="HackerRank">HackerRank</option>
                <option value="AtCoder">AtCoder</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <Input
              label="Username / Handle"
              required
              placeholder="e.g. kushagarwal882"
              {...register('username', { required: true })}
            />
          </div>

          <Input
            label="Full Profile URL"
            required
            placeholder="https://leetcode.com/u/kushagarwal882"
            {...register('profileUrl', { required: true })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Current Rating"
              type="number"
              placeholder="e.g. 1852"
              {...register('currentRating')}
            />
            <Input
              label="Max / Peak Rating"
              type="number"
              placeholder="e.g. 1890"
              {...register('maxRating')}
            />
            <Input
              label="Contests Count"
              type="number"
              placeholder="e.g. 42"
              {...register('contestsAttended')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Rank Title / Division"
              placeholder="e.g. Knight, 3★ Div 2, Specialist"
              {...register('rankTitle')}
            />
            <Input
              label="Global Standing / Standing Percentile"
              placeholder="e.g. Top 4.5%, Institute Rank #12"
              {...register('globalRank')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Total Problems Solved"
              type="number"
              placeholder="e.g. 265"
              {...register('problemsSolved')}
            />
            <Input
              label="Badge / Highlight Text"
              placeholder="e.g. Guardian, 4★, Pupil"
              {...register('badge')}
            />
            <Input
              label="Display Order"
              type="number"
              placeholder="1"
              {...register('displayOrder')}
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isActive"
              {...register('isActive')}
              className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-slate-300 cursor-pointer">
              Show this profile on public website
            </label>
          </div>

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
              {editingItem ? 'Save Profile' : 'Add Profile'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Coding Profile?"
        message={`Are you sure you want to remove the ${itemToDelete?.platform} profile (@${itemToDelete?.username})?`}
        isLoading={isDeleting}
      />
    </div>
  );
};
