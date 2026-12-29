export interface AssetManifest {
  images?: Record<string, string>;
}

export class AssetLoader {
  private images = new Map<string, HTMLImageElement>();

  async load(manifest: AssetManifest): Promise<void> {
    const entries = Object.entries(manifest.images ?? {});
    await Promise.all(
      entries.map(
        ([key, src]) =>
          new Promise<void>((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
              this.images.set(key, img);
              resolve();
            };
            img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
            img.src = src;
          })
      )
    );
  }

  getImage(key: string): HTMLImageElement | undefined {
    return this.images.get(key);
  }
}
