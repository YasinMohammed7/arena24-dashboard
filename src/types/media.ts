export interface Media {
  id: string;
  url?: string;
  filename?: string;
  modelType: string;
  modelId: string;
  type: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetMediaParams {
  modelType: string;
  modelId: string;
  type?: string;
}

export interface UploadMediaData {
  file: File;
  modelType: string;
  modelId: string;
  type: string;
}
