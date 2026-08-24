import React, { useState, useRef } from 'react';
import { mediaService } from '../../services/mediaService.js';
import { useToast } from '../../hooks/useToast.js';
import { Loader } from '../common/Loader.jsx';
import { Button } from '../common/Button.jsx';
import { 
  HiOutlinePhotograph, 
  HiOutlineUpload, 
  HiOutlineTrash, 
  HiOutlineRefresh,
  HiOutlineCheckCircle
} from 'react-icons/hi';

export const ImageUploader = ({
  label = 'Upload Image',
  value, // image URL or object { url, publicId }
  onChange, // callback ({ url, publicId }) => void
  folder = 'portfolio/projects',
  aspectRatio = 'aspect-video',
  className = '',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const toast = useToast();

  const currentUrl = typeof value === 'string' 
    ? value 
    : (Array.isArray(value) ? (value[0]?.url || (typeof value[0] === 'string' ? value[0] : '')) : value?.url);
    
  const currentPublicId = typeof value === 'string' 
    ? null 
    : (Array.isArray(value) ? (value[0]?.publicId || null) : (value?.publicId || null));

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processUpload(file);
  };

  const processUpload = async (file) => {
    // Client-side MIME validation
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files (PNG, JPG, WEBP, SVG, GIF) are supported.');
      return;
    }

    // Size limit: 5MB
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }

    setIsUploading(true);
    try {
      // If an existing publicId is present, we can replace it
      const response = await mediaService.uploadImage(file, folder);
      const asset = response.data;

      // Clean up previous asset if exists
      if (currentPublicId) {
        await mediaService.deleteAsset(currentPublicId, 'image').catch(() => {});
      }

      onChange?.(asset);
      toast.success('Image uploaded to Cloudinary successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to upload image to cloud storage');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = async (e) => {
    e.stopPropagation();
    if (currentPublicId) {
      try {
        await mediaService.deleteAsset(currentPublicId, 'image');
        toast.info('Asset removed from cloud storage');
      } catch (err) {
        console.warn('Asset deletion error:', err.message);
      }
    }
    onChange?.(null);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
          {label}
        </label>
      )}

      <div
        onClick={() => !isUploading && fileInputRef.current?.click()}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center p-4 min-h-[160px] ${aspectRatio}
          ${
            dragActive
              ? 'border-blue-500 bg-blue-500/10'
              : currentUrl
              ? 'border-slate-700/60 bg-slate-950/80 hover:border-blue-500/40'
              : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80'
          }
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-blue-400">
            <Loader size="lg" color="primary" />
            <span className="text-xs font-mono font-medium animate-pulse">
              Streaming to Cloudinary...
            </span>
          </div>
        ) : currentUrl ? (
          <div className="relative w-full h-full group flex items-center justify-center">
            <img
              src={currentUrl}
              alt="Uploaded Asset"
              className="max-h-full max-w-full object-contain rounded-xl shadow-lg"
            />
            {/* Hover overlay with action buttons */}
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                leftIcon={<HiOutlineRefresh className="w-4 h-4" />}
              >
                Replace
              </Button>
              <Button
                type="button"
                size="sm"
                variant="danger"
                onClick={handleRemove}
                leftIcon={<HiOutlineTrash className="w-4 h-4" />}
              >
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/80 mx-auto flex items-center justify-center text-slate-400">
              <HiOutlinePhotograph className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-300">
                <span className="text-blue-400 font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                PNG, JPG, WEBP, SVG or GIF (Max 5MB)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
