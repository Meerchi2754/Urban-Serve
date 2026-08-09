/**
 * Upload image to Cloudinary with custom folder
 * @param file - Image file to upload
 * @param folder - Custom folder path (default: 'profiles')
 * @returns Promise with the uploaded image URL
 */
export const uploadToCloudinary = async (file: File, folder: string = 'profiles'): Promise<string> => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary configuration is missing. Please check your .env file.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', `urbanserve/${folder}`);

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error?.message || 'Failed to upload image';
      
      // Provide helpful error messages
      if (errorMessage.includes('preset')) {
        throw new Error(`Upload preset "${uploadPreset}" not found. Please create it in your Cloudinary dashboard (Settings → Upload → Upload presets). Make sure it's set to "Unsigned" mode.`);
      }
      
      throw new Error(`Cloudinary error: ${errorMessage}`);
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error: any) {
    console.error('Cloudinary upload error:', error);
    
    // Re-throw with original message if it's already formatted
    if (error.message.includes('preset') || error.message.includes('Cloudinary')) {
      throw error;
    }
    
    throw new Error('Failed to upload image to Cloudinary. Please check your internet connection and try again.');
  }
};