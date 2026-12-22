import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CamaraService {
  private stream?: MediaStream;

  async abrir(video: HTMLVideoElement): Promise<void> {
    if (!window.isSecureContext) {
      throw new Error('La cámara requiere HTTPS o localhost.');
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Este navegador no permite acceder a la cámara.');
    }

    this.cerrar();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    });
    video.srcObject = this.stream;
    await video.play();
  }

  capturar(video: HTMLVideoElement): Promise<File> {
    if (!this.stream || video.readyState < 2) {
      return Promise.reject(new Error('La cámara todavía no está lista.'));
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const contexto = canvas.getContext('2d');
    if (!contexto) {
      return Promise.reject(new Error('No fue posible procesar la fotografía.'));
    }
    contexto.drawImage(video, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (!blob) {
          reject(new Error('No fue posible crear la fotografía.'));
          return;
        }
        if (blob.size > 5 * 1024 * 1024) {
          reject(new Error('La fotografía supera el límite de 5 MB.'));
          return;
        }
        resolve(new File([blob], `captura-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      }, 'image/jpeg', 0.92);
    });
  }

  cerrar(): void {
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = undefined;
  }
}
