import { FileUploadResponse } from '../types';

// 安全可靠的上传服务 - 都支持 CORS，无需代理
const UPLOAD_SERVICES = [
  { 
    name: 'gofile.io',
    // 动态获取服务器后上传
    getUploadUrl: async () => {
      const serverRes = await fetch('https://api.gofile.io/servers');
      const serverData = await serverRes.json();
      if (serverData.status === 'ok' && serverData.data?.servers?.length > 0) {
        const server = serverData.data.servers[0].name;
        return `https://${server}.gofile.io/contents/uploadfile`;
      }
      throw new Error('Failed to get upload server');
    },
    parseResponse: async (res: Response) => {
      const data = await res.json();
      if (data.status === 'ok' && data.data?.downloadPage) {
        return data.data.downloadPage;
      }
      throw new Error('Upload failed');
    },
    prepareForm: (form: FormData, file: File) => {
      // gofile 使用 'file' 作为字段名
    }
  },
  { 
    name: 'litterbox (catbox)',
    getUploadUrl: async () => 'https://litterbox.catbox.moe/resources/internals/api.php',
    parseResponse: async (res: Response) => (await res.text()).trim(),
    prepareForm: (form: FormData, file: File) => {
      // litterbox 需要特定字段
      form.delete('file');
      form.append('reqtype', 'fileupload');
      form.append('time', '24h');
      form.append('fileToUpload', file);
    }
  },
];

export const uploadFile = async (file: File): Promise<FileUploadResponse> => {
  // 根据文件大小动态调整超时时间：基础30秒 + 每MB额外5秒，最大180秒
  const fileSizeMB = file.size / (1024 * 1024);
  const timeoutMs = Math.min(30000 + fileSizeMB * 5000, 180000);

  const errors: string[] = [];

  for (const service of UPLOAD_SERVICES) {
    console.log(`Trying ${service.name}...`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      // 动态获取上传 URL
      const uploadUrl = await service.getUploadUrl();
      
      const formData = new FormData();
      formData.append('file', file);
      service.prepareForm(formData, file);

      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
      }

      const link = await service.parseResponse(response);
      console.log(`${service.name} succeeded:`, link);
      
      return { success: true, link };
    } catch (error) {
      clearTimeout(timeoutId);
      const msg = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`${service.name} failed:`, msg);
      errors.push(`${service.name}: ${msg}`);
    }
  }

  return {
    success: false,
    message: `All services failed. ${errors.join('; ')}`,
  };
};