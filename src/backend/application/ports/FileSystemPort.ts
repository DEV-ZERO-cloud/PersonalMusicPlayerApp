export interface FileInfo {
  name: string;
  path: string;
  size: number;
  isDirectory: boolean;
  isFile: boolean;
  createdAt: Date;
  modifiedAt: Date;
  mimeType?: string;
}

export interface DirectoryEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  isFile: boolean;
  size?: number;
  mimeType?: string;
}

export interface FileSystemPort {
  readDirectory(path: string): Promise<DirectoryEntry[]>;
  readFile(path: string): Promise<Buffer>;
  writeFile(path: string, data: Buffer | string): Promise<void>;
  appendFile(path: string, data: Buffer | string): Promise<void>;
  deleteFile(path: string): Promise<void>;
  deleteDirectory(path: string, recursive?: boolean): Promise<void>;
  copyFile(sourcePath: string, destPath: string): Promise<void>;
  moveFile(sourcePath: string, destPath: string): Promise<void>;
  createDirectory(path: string, recursive?: boolean): Promise<void>;
  fileExists(path: string): Promise<boolean>;
  directoryExists(path: string): Promise<boolean>;
  getFileInfo(path: string): Promise<FileInfo>;
  getFreeDiskSpace(): Promise<number>;
  getTotalDiskSpace(): Promise<number>;
  normalizePath(path: string): string;
  joinPaths(...paths: string[]): string;
  getFileExtension(path: string): string;
  getFileName(path: string): string;
  getDirectoryName(path: string): string;
}

export interface FileWatcher {
  watch(path: string, callback: (event: FileWatchEvent) => void): Promise<() => void>;
}

export interface FileWatchEvent {
  type: 'create' | 'modify' | 'delete' | 'rename';
  path: string;
  oldPath?: string;
}