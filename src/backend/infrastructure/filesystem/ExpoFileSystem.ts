import { FileSystemPort, FileInfo, DirectoryEntry } from '../../application/ports/FileSystemPort';

let FileSystem: any;

try {
  FileSystem = require('expo-file-system');
} catch (error) {
  console.warn('expo-file-system not available');
}

export class ExpoFileSystem implements FileSystemPort {
  async readDirectory(path: string): Promise<DirectoryEntry[]> {
    if (!FileSystem) throw new Error('FileSystem not available');

    const fileInfo = await FileSystem.getInfoAsync(path);
    if (!fileInfo.exists || !fileInfo.isDirectory) {
      return [];
    }

    const entries = await FileSystem.readDirectoryAsync(path);
    const result: DirectoryEntry[] = [];

    for (const entry of entries) {
      const fullPath = `${path}/${entry}`;
      const info = await FileSystem.getInfoAsync(fullPath);
      result.push({
        name: entry,
        path: fullPath,
        isDirectory: info.isDirectory ?? false,
        isFile: !(info.isDirectory ?? false),
        size: info.size,
        mimeType: info.mimeType,
      });
    }

    return result;
  }

  async readFile(path: string): Promise<Buffer> {
    if (!FileSystem) throw new Error('FileSystem not available');

    const base64 = await FileSystem.readAsStringAsync(path, { encoding: FileSystem.EncodingType.Base64 });
    return Buffer.from(base64, 'base64');
  }

  async writeFile(path: string, data: Buffer | string): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');

    if (Buffer.isBuffer(data)) {
      await FileSystem.writeAsStringAsync(path, data.toString('base64'), { encoding: FileSystem.EncodingType.Base64 });
    } else {
      await FileSystem.writeAsStringAsync(path, data);
    }
  }

  async appendFile(path: string, data: Buffer | string): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');

    const exists = await this.fileExists(path);
    if (exists) {
      const current = await this.readFile(path);
      const newData = Buffer.isBuffer(data) ? data : Buffer.from(data);
      await this.writeFile(path, Buffer.concat([current, newData]));
    } else {
      await this.writeFile(path, data);
    }
  }

  async deleteFile(path: string): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');
    await FileSystem.deleteAsync(path, { idempotent: true });
  }

  async deleteDirectory(path: string, recursive = true): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');
    await FileSystem.deleteAsync(path, { idempotent: true });
  }

  async copyFile(sourcePath: string, destPath: string): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');
    await FileSystem.copyAsync({ from: sourcePath, to: destPath });
  }

  async moveFile(sourcePath: string, destPath: string): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');
    await FileSystem.moveAsync({ from: sourcePath, to: destPath });
  }

  async createDirectory(path: string, recursive = true): Promise<void> {
    if (!FileSystem) throw new Error('FileSystem not available');
    await FileSystem.makeDirectoryAsync(path, { intermediates: recursive });
  }

  async fileExists(path: string): Promise<boolean> {
    if (!FileSystem) throw new Error('FileSystem not available');
    const info = await FileSystem.getInfoAsync(path);
    return info.exists && !info.isDirectory;
  }

  async directoryExists(path: string): Promise<boolean> {
    if (!FileSystem) throw new Error('FileSystem not available');
    const info = await FileSystem.getInfoAsync(path);
    return info.exists && info.isDirectory;
  }

  async getFileInfo(path: string): Promise<FileInfo> {
    if (!FileSystem) throw new Error('FileSystem not available');
    const info = await FileSystem.getInfoAsync(path);

    return {
      name: path.split('/').pop() ?? '',
      path,
      size: info.size ?? 0,
      isDirectory: info.isDirectory ?? false,
      isFile: !(info.isDirectory ?? false),
      createdAt: new Date(info.creationTime ?? Date.now()),
      modifiedAt: new Date(info.modificationTime ?? Date.now()),
      mimeType: info.mimeType,
    };
  }

  async getFreeDiskSpace(): Promise<number> {
    if (!FileSystem) throw new Error('FileSystem not available');
    return FileSystem.getFreeDiskStorageAsync();
  }

  async getTotalDiskSpace(): Promise<number> {
    if (!FileSystem) throw new Error('FileSystem not available');
    return FileSystem.getTotalDiskCapacityAsync();
  }

  normalizePath(path: string): string {
    return path.replace(/\\/g, '/').replace(/\/+/g, '/');
  }

  joinPaths(...paths: string[]): string {
    return paths
      .map((p) => p.replace(/^\/+|\/+$/g, ''))
      .filter(Boolean)
      .join('/');
  }

  getFileExtension(path: string): string {
    const filename = path.split('/').pop() ?? '';
    const dotIndex = filename.lastIndexOf('.');
    return dotIndex >= 0 ? filename.substring(dotIndex) : '';
  }

  getFileName(path: string): string {
    return path.split('/').pop() ?? '';
  }

  getDirectoryName(path: string): string {
    const lastSlash = path.lastIndexOf('/');
    return lastSlash >= 0 ? path.substring(0, lastSlash) : '';
  }
}