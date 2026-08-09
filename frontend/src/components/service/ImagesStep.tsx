import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { uploadToCloudinary } from '../../utils/cloudinary.util';
import toast from 'react-hot-toast';

interface ImagesStepProps {
  data: {
    images: string[];
  };
  onChange: (field: string, value: string[]) => void;
}

const ImagesStep: React.FC<ImagesStepProps> = ({ data, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remainingSlots = 5 - data.images.length;
    if (remainingSlots <= 0) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    
    setUploading(true);
    try {
      const uploadPromises = filesToUpload.map((file) =>
        uploadToCloudinary(file, 'service-images')
      );
      
      const uploadedUrls = await Promise.all(uploadPromises);
      onChange('images', [...data.images, ...uploadedUrls]);
      toast.success(`${uploadedUrls.length} image(s) uploaded successfully`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = data.images.filter((_, i) => i !== index);
    onChange('images', newImages);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Service Images</h2>
        <p className="text-gray-500 dark:text-gray-400">Upload up to 5 images showcasing your service</p>
      </div>

      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all
          ${
            dragActive
              ? 'border-[#FF6A3D] bg-[#FF6A3D]/10'
              : 'border-gray-200 dark:border-[#2A2D3A] bg-gray-100 dark:bg-[#1E2029] hover:border-[#FF6A3D]/50'
          }
          ${data.images.length >= 5 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileUpload(e.target.files)}
          disabled={uploading || data.images.length >= 5}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-12 h-12 text-[#FF6A3D] animate-spin" />
            <p className="text-gray-500 dark:text-gray-400">Uploading images...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-[#2A2D3A] flex items-center justify-center">
              <Upload className="w-8 h-8 text-gray-500 dark:text-gray-400" />
            </div>
            <div>
              <p className="text-gray-900 dark:text-white font-medium mb-1">
                Drop images here or click to browse
              </p>
              <p className="text-sm text-gray-500">
                PNG, JPG, WEBP up to 10MB ({data.images.length}/5 uploaded)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Image Preview Grid */}
      {data.images.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-300 mb-3">
            Uploaded Images ({data.images.length}/5)
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {data.images.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative group aspect-video rounded-lg overflow-hidden bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A]"
              >
                <img
                  src={image}
                  alt={`Service ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-gray-900 dark:text-white">Image {index + 1}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg p-4">
        <div className="flex items-start gap-3">
          <ImageIcon className="w-5 h-5 text-[#2EE6A6] flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">Image Tips</h3>
            <ul className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
              <li>• Use high-quality, well-lit photos</li>
              <li>• Show before/after results if possible</li>
              <li>• Include images of your work process</li>
              <li>• First image will be used as the main thumbnail</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ImagesStep;
