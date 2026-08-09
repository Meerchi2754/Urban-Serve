import { v2 as cloudinary } from 'cloudinary';
export declare const uploadToCloudinary: (fileBuffer: Buffer, folder: string) => Promise<any>;
export declare const deleteFromCloudinary: (publicId: string) => Promise<void>;
export default cloudinary;
//# sourceMappingURL=cloudinary.util.d.ts.map