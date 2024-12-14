// global.d.ts
export {};

declare global {
  interface HTMLImageElement {
    cropper?: any; // Use a specific type if available, like Cropper from 'cropperjs'
  }
}
